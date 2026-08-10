'use client';

import React, { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import { api, unwrapApiResponse } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import {
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  MapPin,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const checkoutSchema = z
  .object({
    type: z.enum(['DINE_IN', 'TAKEAWAY', 'DELIVERY']),
    branchId: z.string().min(1, 'Branch is required'),
    tableNumber: z.string().optional(),
    deliveryAddress: z
      .object({
        street: z.string().min(5, 'Street address is required'),
        city: z.string().min(2, 'City is required'),
        postalCode: z.string().min(3, 'Postal code is required'),
        instructions: z.string().optional(),
      })
      .optional(),
    notes: z.string().optional(),
    scheduledAt: z.string().optional(),
    couponCode: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'DELIVERY' && (!data.deliveryAddress || !data.deliveryAddress.street)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Delivery address is required',
        path: ['deliveryAddress', 'street'],
      });
    }

    if (data.type === 'DINE_IN' && (!data.tableNumber || data.tableNumber.trim().length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Table number is required',
        path: ['tableNumber'],
      });
    }

    if (data.scheduledAt && new Date(data.scheduledAt) < new Date()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Scheduled time must be in the future',
        path: ['scheduledAt'],
      });
    }
  });

type CheckoutForm = z.infer<typeof checkoutSchema>;

function CheckoutPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qrCodeIdFromUrl = searchParams.get('qrCodeId') || '';
  const { addToast } = useToast();
  const {
    items,
    getSubtotal,
    getTax,
    getTotal,
    clearCart,
    tenantId,
    sessionId,
    branchId,
    qrCodeId: qrCodeIdFromStore,
    setTenant,
    setBranch,
  } = useCartStore();
  const qrCodeId = qrCodeIdFromUrl || qrCodeIdFromStore || '';
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const tenantIdForQuery = tenantId || 'demo-gourmet';

  const { data: branchesData } = useQuery({
    queryKey: ['branches', tenantIdForQuery],
    queryFn: async () => {
      return api.get<{ data: { id: string; name: string; code: string }[] }>(
        `/branches/tenant/${tenantIdForQuery}`,
      );
    },
  });
  const branches: { id: string; name: string; code: string }[] =
    unwrapApiResponse<{ id: string; name: string; code: string }[]>(branchesData as any) || [];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      type: 'TAKEAWAY',
      branchId: branchId || branches[0]?.id || '',
      tableNumber: qrCodeId ? 'QR' : undefined,
    },
  });

  const orderType = watch('type');

  useEffect(() => {
    setTenant(tenantIdForQuery);
  }, [setTenant, tenantIdForQuery]);

  useEffect(() => {
    if (branches.length === 0) return;

    const branchStillExists = branchId
      ? branches.some((branch) => branch.id === branchId)
      : false;

    const validBranchId = branchStillExists ? branchId! : branches[0].id;

    setValue('branchId', validBranchId);

    if (!branchStillExists) {
      setBranch(validBranchId);
    }
  }, [branchId, branches, setBranch, setValue]);

  // Fetch SaaS / Tenant config for ordering pause status
  const { data: configData } = useQuery({
    queryKey: ['admin-config', tenantIdForQuery],
    queryFn: async () => api.get<any>('/admin-config', { 'x-tenant-id': tenantIdForQuery }),
  });

  const config: any = unwrapApiResponse(configData) || configData;
  const isOrderingPaused = config?.isOrderingPaused === true;

  const onSubmit = async (data: CheckoutForm) => {
    if (isOrderingPaused) {
      addToast({
        title: 'Ordering Paused',
        description:
          'Online ordering is currently paused by the restaurant. You cannot place orders right now.',
        variant: 'destructive',
      });
      return;
    }

    if (items.length === 0) {
      addToast({
        title: 'Cart is empty',
        description: 'Add items before checkout',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const orderData = {
        tenantId: tenantIdForQuery,
        branchId: data.branchId,
        type: data.type,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          selectedOptions: item.selectedOptions,
          notes: item.notes,
        })),
        ...(data.tableNumber && { tableNumber: data.tableNumber }),
        ...(qrCodeId && { qrCodeId }),
        ...(data.deliveryAddress && { deliveryAddress: data.deliveryAddress }),
        ...(data.notes && { notes: data.notes }),
        ...(data.scheduledAt && { scheduledAt: data.scheduledAt }),
        ...(data.couponCode && { couponCode: data.couponCode }),
        ...(sessionId && { cartSessionId: sessionId }),
      };

      const authHeaders: Record<string, string> = useAuthStore.getState().accessToken
        ? { Authorization: `Bearer ${useAuthStore.getState().accessToken}` }
        : {};

      const checkoutResponseRaw = await api.post<{
        success: boolean;
        order: { id: string; orderNumber: string };
        payment?: { paymentIntentId: string; clientSecret: string };
      }>(
        `/checkout/process`,
        orderData,
        {
          'x-tenant-id': tenantIdForQuery,
          ...authHeaders,
        },
      );

      const checkoutResponse =
        unwrapApiResponse<{
          success: boolean;
          order: { id: string; orderNumber: string };
          payment?: { paymentIntentId: string; clientSecret: string };
        }>(checkoutResponseRaw) || checkoutResponseRaw;

      if (!checkoutResponse?.success || !checkoutResponse.order?.id) {
        throw new Error('Checkout failed. Please try again or contact support.');
      }

      const orderId = checkoutResponse.order.id;

      if (checkoutResponse.payment?.paymentIntentId) {
        await api.post(
          `/payments/confirm`,
          { orderId, paymentIntentId: checkoutResponse.payment.paymentIntentId },
          {
            'x-tenant-id': tenantIdForQuery,
            ...authHeaders,
          },
        );
      }

      await clearCart();

      // Save order ID to localStorage so it appears in "My Orders" even for guest users
      try {
        const existing = JSON.parse(localStorage.getItem('placedOrderIds') || '[]');
        if (!existing.includes(orderId)) {
          existing.unshift(orderId); // newest first
          localStorage.setItem('placedOrderIds', JSON.stringify(existing.slice(0, 50)));
        }
      } catch {}

      addToast({
        title: 'Order placed successfully!',
        description: `Order #${checkoutResponse.order.orderNumber}`,
        variant: 'success',
      });
      router.push(`/order-success/${orderId}`);
    } catch (error) {
      addToast({
        title: 'Order failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderId) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center p-4">
        <div className="text-center max-w-md w-full bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-10 shadow-2xl">
          <div className="bg-emerald-100 text-emerald-600 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto mb-5 shadow-sm">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Order Submitted</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-2">Order Confirmed!</h1>
          <p className="text-slate-500 text-xs sm:text-sm mb-6 leading-relaxed">
            Your order has been sent directly to the kitchen.
          </p>
          <div className="space-y-3">
            <Link href={`/order-success/${orderId}`}>
              <Button className="w-full h-12 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold rounded-2xl shadow-md border-0 transition-all">
                View Order Details &rarr;
              </Button>
            </Link>
            <Link href="/menu">
              <Button
                variant="outline"
                className="w-full h-11 border-slate-200 text-slate-700 font-bold rounded-2xl"
              >
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center p-4">
        <div className="text-center max-w-md w-full bg-white rounded-3xl border border-slate-200/90 p-8 shadow-xl">
          <ShoppingBag className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-900 text-lg font-bold">Your basket is empty</p>
          <p className="text-slate-400 text-xs mt-1 mb-6">Add items to proceed to checkout.</p>
          <Link href="/menu">
            <Button className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl px-6 h-11">
              Browse Menu
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8 pb-20">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/70 text-slate-700 text-[11px] font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Secure Checkout</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Complete Your Order</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Specify service type, branch location & details
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xl space-y-6">
            <h2 className="font-extrabold text-slate-900 text-lg border-b border-slate-100 pb-3 flex items-center gap-2">
              <Store className="h-5 w-5 text-amber-500" /> Service & Branch
            </h2>

            {/* Order Type Selector Pills */}
            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 block">
                Order Type
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'DINE_IN', label: 'Dine In', icon: UtensilsCrossed },
                  { value: 'TAKEAWAY', label: 'Takeaway', icon: Store },
                  { value: 'DELIVERY', label: 'Delivery', icon: MapPin },
                ].map((type) => {
                  const isSelected = orderType === type.value;
                  return (
                    <label
                      key={type.value}
                      className={cn(
                        'flex flex-col items-center justify-center p-3.5 rounded-2xl border cursor-pointer transition-all text-center gap-1.5',
                        isSelected
                          ? 'bg-amber-400/10 border-amber-400 text-slate-950 font-black shadow-xs ring-1 ring-amber-400'
                          : 'bg-slate-50/50 border-slate-200/80 text-slate-600 font-semibold hover:bg-slate-100',
                      )}
                    >
                      <input
                        type="radio"
                        value={type.value}
                        {...register('type')}
                        className="sr-only"
                      />
                      <type.icon
                        className={cn('h-4 w-4', isSelected ? 'text-amber-600' : 'text-slate-400')}
                      />
                      <span className="text-xs">{type.label}</span>
                    </label>
                  );
                })}
              </div>
              {errors.type && (
                <p className="text-rose-600 text-xs font-bold mt-1.5">{errors.type.message}</p>
              )}
            </div>

            {/* Branch Selection */}
            <div>
              <Label
                htmlFor="branchId"
                className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 block"
              >
                Select Branch
              </Label>
              <select
                {...register('branchId')}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent text-slate-900"
              >
                <option value="">Select location...</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name} ({branch.code})
                  </option>
                ))}
              </select>
              {errors.branchId && (
                <p className="text-rose-600 text-xs font-bold mt-1.5">{errors.branchId.message}</p>
              )}
            </div>

            {/* Table Number for Dine In */}
            {orderType === 'DINE_IN' && (
              <div>
                <Label
                  htmlFor="tableNumber"
                  className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 block"
                >
                  Table Number
                </Label>
                <Input
                  id="tableNumber"
                  {...register('tableNumber')}
                  placeholder="E.g. Table 4 or A12"
                  className="rounded-2xl border-slate-200 bg-slate-50/50 h-11 text-xs sm:text-sm font-medium"
                />
                {errors.tableNumber && (
                  <p className="text-rose-600 text-xs font-bold mt-1.5">
                    {errors.tableNumber.message}
                  </p>
                )}
              </div>
            )}

            {/* Delivery Address for Delivery */}
            {orderType === 'DELIVERY' && (
              <div className="space-y-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                  Delivery Address Details
                </Label>
                <div>
                  <Input
                    {...register('deliveryAddress.street')}
                    placeholder="Street Address (e.g. 123 Main St)"
                    className="rounded-xl border-slate-200 bg-white h-10 text-xs sm:text-sm font-medium"
                  />
                  {errors.deliveryAddress?.street && (
                    <p className="text-rose-600 text-xs font-bold mt-1">
                      {errors.deliveryAddress.street.message}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Input
                      {...register('deliveryAddress.city')}
                      placeholder="City"
                      className="rounded-xl border-slate-200 bg-white h-10 text-xs sm:text-sm font-medium"
                    />
                    {errors.deliveryAddress?.city && (
                      <p className="text-rose-600 text-xs font-bold mt-1">
                        {errors.deliveryAddress.city.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Input
                      {...register('deliveryAddress.postalCode')}
                      placeholder="Postal Code"
                      className="rounded-xl border-slate-200 bg-white h-10 text-xs sm:text-sm font-medium"
                    />
                    {errors.deliveryAddress?.postalCode && (
                      <p className="text-rose-600 text-xs font-bold mt-1">
                        {errors.deliveryAddress.postalCode.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Order Notes */}
            <div>
              <Label
                htmlFor="notes"
                className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 block"
              >
                Order Notes (Optional)
              </Label>
              <textarea
                {...register('notes')}
                placeholder="Special delivery or preparation notes..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
                rows={2}
              />
            </div>

            {/* Schedule Order */}
            <div>
              <Label
                htmlFor="scheduledAt"
                className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 block"
              >
                Schedule Order (Optional)
              </Label>
              <Input
                id="scheduledAt"
                type="datetime-local"
                {...register('scheduledAt')}
                className="rounded-xl border-slate-200 bg-white h-10 text-xs sm:text-sm font-medium"
              />
              {errors.scheduledAt && (
                <p className="text-rose-600 text-xs font-bold mt-1">{errors.scheduledAt.message}</p>
              )}
              <p className="text-[10px] text-slate-500 mt-1">Leave empty for ASAP</p>
            </div>

            {/* Coupon Code */}
            <div>
              <Label
                htmlFor="couponCode"
                className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 block"
              >
                Coupon Code (Optional)
              </Label>
              <Input
                id="couponCode"
                {...register('couponCode')}
                placeholder="Enter coupon code"
                className="rounded-xl border-slate-200 bg-white h-10 text-xs sm:text-sm font-medium"
              />
              {errors.couponCode && (
                <p className="text-rose-600 text-xs font-bold mt-1">{errors.couponCode.message}</p>
              )}
            </div>
          </div>

          {/* Order Summary Panel */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xl space-y-4">
            <h2 className="font-extrabold text-slate-900 text-lg border-b border-slate-100 pb-3">
              Order Items Summary
            </h2>
            <div className="space-y-2.5">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-xs sm:text-sm font-medium">
                  <span className="text-slate-600">
                    <strong className="text-slate-900">{item.quantity}x</strong> {item.menuItemName}
                  </span>
                  <span className="font-bold text-slate-900">${item.lineTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 pt-4 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900">${getSubtotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax</span>
                <span className="font-bold text-slate-900">${getTax().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base sm:text-lg font-black border-t border-slate-100 pt-3 text-slate-900">
                <span>Total Amount</span>
                <span className="text-2xl text-slate-900">${getTotal().toFixed(2)}</span>
              </div>
            </div>
          </div>

          {isOrderingPaused && (
            <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 text-center text-rose-700">
              <p className="font-extrabold text-sm flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                Online ordering is currently paused by the restaurant.
              </p>
              <p className="text-xs mt-1 text-rose-600">
                You cannot place new orders right now. Please check back later.
              </p>
            </div>
          )}

          <Button
            type="submit"
            className={cn(
              'w-full h-14 font-black text-base rounded-2xl shadow-lg transition-all border-0',
              isOrderingPaused
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-400/20 active:scale-95',
            )}
            disabled={isSubmitting || isOrderingPaused}
          >
            {isOrderingPaused
              ? 'Ordering Paused'
              : isSubmitting
                ? 'Placing Order...'
                : `Place Order — $${getTotal().toFixed(2)}`}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutPageContent />
    </Suspense>
  );
}

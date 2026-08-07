'use client';

import React, { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import { api, unwrapApiResponse } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

const checkoutSchema = z.object({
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
}).superRefine((data, ctx) => {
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
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

function CheckoutPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qrCodeIdFromUrl = searchParams.get('qrCodeId') || '';
  const { addToast } = useToast();
  const { items, getSubtotal, getTax, getTotal, clearCart, tenantId, sessionId, branchId, qrCodeId: qrCodeIdFromStore, setTenant } =
    useCartStore();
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
    if (branches.length > 0 && !branchId) {
      setValue('branchId', branches[0].id);
    }
    if (branchId) {
      setValue('branchId', branchId);
    }
  }, [branchId, branches, setValue]);

  useEffect(() => {
    if (items.length === 0) {
      router.push('/cart');
    }
  }, [items.length, router]);

  const onSubmit = async (data: CheckoutForm) => {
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
        ...(sessionId && { cartSessionId: sessionId }),
      };

      const authHeaders: Record<string, string> = useAuthStore.getState().accessToken
        ? { Authorization: `Bearer ${useAuthStore.getState().accessToken}` }
        : {};

      const response = await api.post<{ id: string; orderNumber: string }>(`/orders`, orderData, {
        'x-tenant-id': tenantIdForQuery,
        ...authHeaders,
      });

      setOrderId(response.id);
      await clearCart();
      addToast({
        title: 'Order placed successfully!',
        description: `Order #${response.orderNumber}`,
        variant: 'success',
      });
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="bg-emerald-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <svg
              className="h-8 w-8 text-emerald-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Order Confirmed!</h1>
          <p className="text-slate-600 mb-6">Your order has been placed successfully.</p>
          <div className="space-y-3">
            <Link href={`/order-success/${orderId}`}>
              <Button className="w-full">View Order</Button>
            </Link>
            <Link href="/menu">
              <Button variant="outline" className="w-full">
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 text-lg">Your cart is empty</p>
          <Link href="/menu">
            <Button className="mt-4">Browse Menu</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Checkout</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h2 className="font-semibold text-slate-900 text-base">Order Details</h2>
            <div>
              <Label htmlFor="type">Order Type</Label>
              <select
                {...register('type')}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent"
              >
                <option value="DINE_IN">Dine In</option>
                <option value="TAKEAWAY">Takeaway</option>
                <option value="DELIVERY">Delivery</option>
              </select>
              {errors.type && <p className="text-red-600 text-sm mt-1">{errors.type.message}</p>}
            </div>

            <div>
              <Label htmlFor="branchId">Branch</Label>
              <select
                {...register('branchId')}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent"
              >
                <option value="">Select branch</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name} ({branch.code})
                  </option>
                ))}
              </select>
              {errors.branchId && (
                <p className="text-red-600 text-sm mt-1">{errors.branchId.message}</p>
              )}
            </div>

            {orderType === 'DINE_IN' && (
              <div>
                <Label htmlFor="tableNumber">Table Number</Label>
                <Input id="tableNumber" {...register('tableNumber')} placeholder="e.g. A1" />
              </div>
            )}

            {orderType === 'DELIVERY' && (
              <div className="space-y-3">
                <Label>Delivery Address</Label>
                <Input {...register('deliveryAddress.street')} placeholder="Street address" />
                {errors.deliveryAddress?.street && (
                  <p className="text-red-600 text-sm">{errors.deliveryAddress.street.message}</p>
                )}
                <Input {...register('deliveryAddress.city')} placeholder="City" />
                {errors.deliveryAddress?.city && (
                  <p className="text-red-600 text-sm">{errors.deliveryAddress.city.message}</p>
                )}
                <Input {...register('deliveryAddress.postalCode')} placeholder="Postal Code" />
                {errors.deliveryAddress?.postalCode && (
                  <p className="text-red-600 text-sm">
                    {errors.deliveryAddress.postalCode.message}
                  </p>
                )}
              </div>
            )}

            <div>
              <Label htmlFor="notes">Order Notes (optional)</Label>
              <textarea
                {...register('notes')}
                placeholder="Any special instructions..."
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 resize-none"
                rows={2}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="font-semibold text-slate-900 text-base mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-slate-600">
                    {item.quantity}x {item.menuItemName}
                  </span>
                  <span className="font-medium text-slate-900">${item.lineTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-200 pt-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Subtotal</span>
                <span className="text-slate-900">${getSubtotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Tax</span>
                <span className="text-slate-900">${getTax().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <span className="text-slate-900">Total</span>
                <span className="text-brand-600">${getTotal().toFixed(2)}</span>
              </div>
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'Placing Order...' : `Place Order — $${getTotal().toFixed(2)}`}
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

'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { api, unwrapApiResponse } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { OrderStatusBadge } from '@/components/storefront/order-status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Sparkles, XCircle, ShieldCheck } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { DeliveryTracker } from '@/components/storefront/delivery-tracker';

export default function OrderDetailPage({ params }: { params: { orderId: string } }) {
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [isCancelling, setIsCancelling] = useState(false);
  const tenantId = 'demo-gourmet';
  const orderId = params.orderId;
  const { addToast } = useToast();

  useRealtimeOrders(tenantId, undefined, () => {
    queryClient.invalidateQueries({ queryKey: ['orders', tenantId, 'detail', orderId] });
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['orders', tenantId, 'detail', orderId],
    queryFn: async () => {
      const authToken = useAuthStore.getState().accessToken;
      return api.get<{ data: any }>(`/orders/${orderId}`, {
        'x-tenant-id': tenantId,
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      });
    },
    enabled: !!orderId,
  });
  const order: any = unwrapApiResponse<any>(data as any);

  const cancelMutation = useMutation({
    mutationFn: async () => {
      return api.delete(`/orders/${orderId}`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
    onSuccess: () => {
      addToast({
        title: 'Order cancelled',
        description: 'Your order has been cancelled.',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['orders', tenantId, 'detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', tenantId, user?.id] });
    },
    onError: (err) => {
      addToast({
        title: 'Cancel failed',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'destructive',
      });
    },
  });

  const handleCancel = () => {
    if (window.confirm('Cancel this order? This cannot be undone.')) {
      setIsCancelling(true);
      cancelMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full text-center space-y-4">
          <Skeleton className="h-8 w-48 mx-auto rounded-xl" />
          <Skeleton className="h-4 w-32 mx-auto rounded-md" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center p-4">
        <div className="text-center bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full shadow-xl">
          <p className="text-slate-900 font-extrabold text-xl mb-2">Order Not Found</p>
          <p className="text-slate-400 text-xs mb-6">
            Could not retrieve tracking details for this order.
          </p>
          <Link href="/account/orders">
            <Button className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl px-6 h-10">
              Back to Orders
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8 pb-20">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/account/orders"
          className="inline-flex items-center text-xs font-bold text-slate-700 bg-white border border-slate-200/90 hover:bg-slate-950 hover:text-white px-4 py-2.5 rounded-xl mb-6 transition-all shadow-sm group"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5 group-hover:-translate-x-0.5 transition-transform" />
          Back to My Orders
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xl mb-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold uppercase tracking-wider mb-2">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>Live Order Tracking</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                Order #{order.orderNumber}
              </h1>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
            {order.userId === user?.id &&
              (order.status === 'PENDING' || order.status === 'CONFIRMED') && (
                <Button
                  onClick={handleCancel}
                  disabled={isCancelling || cancelMutation.isPending}
                  className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl px-4 h-9 text-xs font-bold"
                >
                  <XCircle className="h-4 w-4 mr-1.5" />
                  {isCancelling || cancelMutation.isPending ? 'Cancelling...' : 'Cancel Order'}
                </Button>
              )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Branch
              </p>
              <p className="font-extrabold text-xs text-slate-900">
                {order.branch?.name || 'Main Kitchen'}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Service Type
              </p>
              <p className="font-extrabold text-xs text-slate-900">{order.type}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Payment
              </p>
              <p className="font-extrabold text-xs text-slate-900">{order.paymentStatus}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Total
              </p>
              <p className="font-black text-sm text-slate-900">
                ${Number(order.totalAmount).toFixed(2)}
              </p>
            </div>
            {order.scheduledAt && (
              <div className="col-span-2 sm:col-span-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Scheduled For
                </p>
                <p className="font-extrabold text-xs text-slate-900">
                  {new Date(order.scheduledAt).toLocaleString()}
                </p>
              </div>
            )}
          </div>

          {order.items && order.items.length > 0 && (
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h3 className="font-extrabold text-slate-900 text-sm">Items Breakdown</h3>
              <div className="space-y-2">
                {order.items.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-start p-3 bg-slate-50 rounded-xl text-xs sm:text-sm font-medium"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {item.quantity}x {item.menuItemName}
                      </p>
                      {item.notes && (
                        <p className="text-xs text-slate-500 mt-0.5 italic">Note: {item.notes}</p>
                      )}
                    </div>
                    <span className="font-bold text-slate-900">
                      ${Number(item.subtotal).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Delivery OTP Card */}
          {order.deliveryOtp && order.type === 'DELIVERY' && (
            <div className="bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-900 text-white p-5 rounded-2xl border border-purple-500/30 shadow-lg flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-purple-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" /> Delivery Verification OTP
                </p>
                <p className="text-xs text-slate-300">
                  {order.deliveryOtp.isVerified
                    ? '✅ OTP Verified by Driver'
                    : 'Give this 4-digit code to your driver upon arrival:'}
                </p>
              </div>
              <div className="bg-slate-950/90 px-4 py-2 rounded-xl border border-purple-400/40 text-center font-mono font-black text-2xl text-amber-400 tracking-widest shadow-inner">
                {order.deliveryOtp.otpCode}
              </div>
            </div>
          )}

          {/* Live Delivery Tracker */}
          <div className="border-t border-slate-100 pt-6">
            <h3 className="font-extrabold text-slate-900 text-sm mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" /> Order Tracking
            </h3>
            <DeliveryTracker
              orderId={order.id}
              orderStatus={order.status}
              branchName={order.branch?.name}
              estimatedMinutes={order.type === 'DELIVERY' ? 30 : 15}
              deliveryAddress={order.deliveryAddress}
            />
          </div>

          {order.statusHistory && order.statusHistory.length > 0 && (
            <div className="border-t border-slate-100 pt-6">
              <h3 className="font-extrabold text-slate-900 text-sm mb-4 flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-500" /> Status Timeline History
              </h3>
              <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {order.statusHistory.map((history: any) => (
                  <div
                    key={history.id}
                    className="relative flex flex-col sm:flex-row sm:items-center gap-2 text-xs"
                  >
                    <span className="absolute -left-6 top-1.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-4 ring-white" />
                    <OrderStatusBadge status={history.status} />
                    <span className="text-slate-400 font-semibold text-[11px]">
                      {new Date(history.createdAt).toLocaleString()}
                    </span>
                    {history.note && (
                      <span className="text-slate-600 font-medium">— {history.note}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

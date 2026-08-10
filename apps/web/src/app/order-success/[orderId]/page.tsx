'use client';

export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { api, unwrapApiResponse } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { OrderStatusBadge } from '@/components/storefront/order-status-badge';
import { ArrowLeft, Copy, Check, CheckCircle2, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export default function OrderSuccessPage() {
  const params = useParams();
  const orderId = params.orderId as string;
  const tenantId = 'demo-gourmet';
  const [copied, setCopied] = useState(false);
  const queryClient = useQueryClient();

  useRealtimeOrders(tenantId, undefined, () => {
    queryClient.invalidateQueries({ queryKey: ['orders', tenantId, 'detail', orderId] });
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['orders', tenantId, 'detail', orderId],
    queryFn: async () => {
      const token = useAuthStore.getState().accessToken;
      return api.get<{ data: any }>(`/orders/${orderId}`, {
        'x-tenant-id': tenantId,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      });
    },
    enabled: !!orderId,
  });
  const order: any = unwrapApiResponse<any>(data as any);

  const copyOrderNumber = () => {
    if (order?.orderNumber) {
      navigator.clipboard.writeText(order.orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full text-center space-y-4">
          <Skeleton className="h-12 w-12 rounded-full mx-auto" />
          <Skeleton className="h-6 w-3/4 mx-auto rounded-lg" />
          <Skeleton className="h-4 w-1/2 mx-auto rounded-md" />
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
            Could not locate order details for the given ID.
          </p>
          <Link href="/menu">
            <Button className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl px-6 h-10">
              Back to Menu
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8 pb-20">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/menu"
          className="inline-flex items-center text-xs font-bold text-slate-700 bg-white border border-slate-200/90 hover:bg-slate-950 hover:text-white px-4 py-2.5 rounded-xl mb-6 transition-all shadow-sm group"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5 group-hover:-translate-x-0.5 transition-transform" />
          Back to Menu
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xl mb-6 space-y-6">
          <div className="text-center border-b border-slate-100 pb-6">
            <div className="bg-emerald-100 text-emerald-600 rounded-2xl w-16 h-16 flex items-center justify-center mx-auto mb-4 shadow-sm">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              <span>Order Received</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900">Order Confirmed!</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Thank you! Your order is being processed by our kitchen staff.
            </p>
          </div>

          {/* Copyable Order Number Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 flex items-center justify-between shadow-md">
            <div>
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                Order Reference
              </p>
              <p className="text-xl sm:text-2xl font-mono font-black text-amber-400 tracking-tight">
                #{order.orderNumber}
              </p>
            </div>
            <button
              onClick={copyOrderNumber}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-all border border-slate-700 flex items-center gap-1.5 text-xs font-bold"
              aria-label="Copy order number"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-amber-400" /> Copy ID
                </>
              )}
            </button>
          </div>

          {/* Details Overview Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Status
              </p>
              <OrderStatusBadge status={order.status} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Payment
              </p>
              <p className="font-extrabold text-xs text-slate-900">{order.paymentStatus}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Type
              </p>
              <p className="font-extrabold text-xs text-slate-900">{order.type}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Total
              </p>
              <p className="font-black text-sm text-slate-900">
                ${Number(order.totalAmount).toFixed(2)}
              </p>
            </div>
          </div>

          {/* Items Breakdown */}
          {order.items && order.items.length > 0 && (
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h3 className="font-extrabold text-slate-900 text-sm">Ordered Items</h3>
              <div className="space-y-2">
                {order.items.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center text-xs sm:text-sm font-medium p-2 bg-slate-50 rounded-xl"
                  >
                    <span className="text-slate-700">
                      <strong className="text-slate-900">{item.quantity}x</strong>{' '}
                      {item.menuItemName}
                    </span>
                    <span className="font-bold text-slate-900">
                      ${Number(item.subtotal).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link href={`/orders/${orderId}`} className="flex-1">
            <Button
              variant="outline"
              className="w-full h-12 border-slate-200 text-slate-700 font-bold rounded-2xl"
            >
              View Live Tracking
            </Button>
          </Link>
          <Link href="/menu" className="flex-1">
            <Button className="w-full h-12 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-2xl shadow-md border-0 transition-all">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

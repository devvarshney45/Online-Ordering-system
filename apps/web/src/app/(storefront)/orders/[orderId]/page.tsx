'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api, unwrapApiResponse } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { OrderStatusBadge } from '@/components/storefront/order-status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function OrderDetailPage({ params }: { params: { orderId: string } }) {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const tenantId = 'demo-gourmet';
  const orderId = params.orderId;

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['orders', tenantId, 'detail', orderId],
    queryFn: async () => {
      return api.get<{ data: any }>(`/orders/${orderId}`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
    enabled: !!orderId && isAuthenticated,
  });
  const order: any = unwrapApiResponse<any>(data as any);

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 text-lg">Order not found</p>
          <Link href="/account/orders">
            <Button className="mt-4">Back to Orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/account/orders"
          className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
        >
          ← Back to Orders
        </Link>

        <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Order #{order.orderNumber}</h1>
              <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-sm text-slate-500">Branch</p>
              <p className="font-medium text-slate-900">{order.branch?.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Type</p>
              <p className="font-medium text-slate-900">{order.type}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Payment Status</p>
              <p className="font-medium text-slate-900">{order.paymentStatus}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Total</p>
              <p className="font-medium text-slate-900">${Number(order.totalAmount).toFixed(2)}</p>
            </div>
          </div>

          {order.items && order.items.length > 0 && (
            <div>
              <h3 className="font-semibold text-slate-900 mb-3">Items</h3>
              <div className="space-y-3">
                {order.items.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-start border-b border-slate-100 pb-2 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {item.quantity}x {item.menuItemName}
                      </p>
                      {item.notes && <p className="text-xs text-slate-500 mt-1">{item.notes}</p>}
                    </div>
                    <span className="font-medium">${Number(item.subtotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {order.statusHistory && order.statusHistory.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold text-slate-900 mb-3">Status History</h3>
              <div className="space-y-2">
                {order.statusHistory.map((history: any) => (
                  <div key={history.id} className="flex items-center gap-3 text-sm">
                    <OrderStatusBadge status={history.status} />
                    <span className="text-slate-500">
                      {new Date(history.createdAt).toLocaleString()}
                    </span>
                    {history.note && <span className="text-slate-600">— {history.note}</span>}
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

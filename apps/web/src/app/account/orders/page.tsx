'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, unwrapApiResponse } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { OrderStatusBadge } from '@/components/storefront/order-status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { XCircle } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

export default function AccountOrdersPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const tenantId = 'demo-gourmet';

  const { data, isLoading, error } = useQuery({
    queryKey: ['orders', tenantId, user?.id],
    queryFn: async () => {
      return api.get<{ data: any[]; meta: unknown }>(`/orders?limit=50`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
    enabled: isAuthenticated,
  });
  const orders: any[] = unwrapApiResponse<any[]>(data as any) || [];

  const cancelMutation = useMutation({
    mutationFn: async (orderId: string) => {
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

  const handleCancel = (orderId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Cancel this order? This cannot be undone.')) {
      cancelMutation.mutate(orderId);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-sm text-slate-500">Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">My Orders</h1>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-slate-500">Failed to load orders</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-500 text-lg mb-4">No orders yet</p>
            <Link href="/menu">
              <Button>Start Ordering</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="block bg-white rounded-lg border border-slate-200 p-4 hover:shadow-md transition-shadow"
              >
                <Link href={`/orders/${order.id}`} className="block">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold text-slate-900">#{order.orderNumber}</p>
                      <p className="text-sm text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">{order.items?.length || 0} items</span>
                    <span className="font-semibold text-brand-600">
                      ${Number(order.totalAmount).toFixed(2)}
                    </span>
                  </div>
                </Link>
                {order.userId === user?.id &&
                  (order.status === 'PENDING' || order.status === 'CONFIRMED') && (
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <Button
                        onClick={(e) => handleCancel(order.id, e)}
                        disabled={cancelMutation.isPending}
                        className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg px-3 h-8 text-xs font-bold w-full"
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1.5" />
                        {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Order'}
                      </Button>
                    </div>
                  )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

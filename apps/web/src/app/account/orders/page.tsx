'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, unwrapApiResponse } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { OrderStatusBadge } from '@/components/storefront/order-status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { XCircle, ShoppingBag, Clock, ChevronRight, Package } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

const tenantId = 'demo-gourmet';

/** Fetch a single order by ID (works for both guest + authenticated) */
async function fetchOrderById(orderId: string) {
  try {
    const authToken = useAuthStore.getState().accessToken;
    const res = await api.get<{ data: any }>(`/orders/${orderId}`, {
      'x-tenant-id': tenantId,
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    });
    return unwrapApiResponse<any>(res as any);
  } catch {
    return null;
  }
}

export default function AccountOrdersPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  // IDs from localStorage (guest + authenticated orders placed this browser)
  const [localOrderIds, setLocalOrderIds] = useState<string[]>([]);
  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('placedOrderIds') || '[]');
      setLocalOrderIds(Array.isArray(ids) ? ids : []);
    } catch {
      setLocalOrderIds([]);
    }
  }, []);

  // Fetch authenticated user orders
  const { data: authData, isLoading: authLoading } = useQuery({
    queryKey: ['orders', tenantId, user?.id],
    queryFn: async () =>
      api.get<{ data: any[]; meta: unknown }>(`/orders?limit=50`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      }),
    enabled: isAuthenticated,
  });
  const authOrders: any[] = unwrapApiResponse<any[]>(authData as any) || [];

  // Fetch guest/localStorage orders (ones not already in authOrders)
  const authOrderIds = new Set(authOrders.map((o) => o.id));
  const guestIds = localOrderIds.filter((id) => !authOrderIds.has(id));

  const { data: guestOrdersData, isLoading: guestLoading } = useQuery({
    queryKey: ['guest-orders', guestIds.join(',')],
    queryFn: async () => {
      const results = await Promise.all(guestIds.map(fetchOrderById));
      return results.filter(Boolean);
    },
    enabled: guestIds.length > 0,
  });
  const guestOrders: any[] = guestOrdersData || [];

  // Merge: authenticated orders first (already have them), then guest-only orders
  const allOrders = [
    ...authOrders,
    ...guestOrders.filter((g) => !authOrderIds.has(g.id)),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const isLoading = (isAuthenticated && authLoading) || (guestIds.length > 0 && guestLoading);

  const cancelMutation = useMutation({
    mutationFn: async (orderId: string) =>
      api.delete(`/orders/${orderId}`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      }),
    onSuccess: () => {
      addToast({ title: 'Order cancelled', description: 'Your order has been cancelled.', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['orders', tenantId, user?.id] });
      queryClient.invalidateQueries({ queryKey: ['guest-orders'] });
    },
    onError: (err) =>
      addToast({
        title: 'Cancel failed',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'destructive',
      }),
  });

  const handleCancel = (orderId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Cancel this order? This cannot be undone.')) {
      cancelMutation.mutate(orderId);
    }
  };

  const statusColors: Record<string, string> = {
    PENDING: 'bg-amber-50 border-amber-200',
    CONFIRMED: 'bg-blue-50 border-blue-200',
    PREPARING: 'bg-orange-50 border-orange-200',
    READY: 'bg-emerald-50 border-emerald-200',
    OUT_FOR_DELIVERY: 'bg-purple-50 border-purple-200',
    DELIVERED: 'bg-emerald-50 border-emerald-200',
    COMPLETED: 'bg-slate-50 border-slate-200',
    CANCELLED: 'bg-red-50 border-red-200',
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 flex items-center justify-center shadow-lg shadow-amber-400/30">
            <Package className="h-5 w-5 text-slate-900" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">My Orders</h1>
            <p className="text-slate-400 text-xs mt-0.5">
              {allOrders.length > 0 ? `${allOrders.length} order${allOrders.length !== 1 ? 's' : ''} found` : 'Track all your orders here'}
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <Skeleton className="h-5 w-32 rounded-lg" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-48 rounded-md" />
                <div className="flex justify-between mt-4">
                  <Skeleton className="h-4 w-20 rounded-md" />
                  <Skeleton className="h-4 w-16 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : allOrders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 shadow-sm">
            <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-5">
              <ShoppingBag className="h-9 w-9 text-slate-300" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">No orders yet</h2>
            <p className="text-slate-400 text-sm mb-6">Your orders will appear here after you place them.</p>
            <Link href="/menu">
              <Button className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-2xl px-8 h-11 shadow-md shadow-amber-400/20 border-0">
                Start Ordering
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {allOrders.map((order) => (
              <Link key={order.id} href={`/orders/${order.id}`} className="block group">
                <div
                  className={`bg-white rounded-2xl border shadow-sm hover:shadow-xl transition-all duration-300 group-hover:-translate-y-0.5 overflow-hidden ${statusColors[order.status] || 'bg-white border-slate-200'}`}
                >
                  {/* Top status bar */}
                  <div className="h-1 w-full bg-gradient-to-r from-amber-400 to-amber-300 opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center flex-shrink-0">
                          <ShoppingBag className="h-4 w-4 text-amber-400" />
                        </div>
                        <div>
                          <p className="font-black text-slate-900 text-sm leading-none">
                            #{order.orderNumber}
                          </p>
                          <p className="text-[11px] text-slate-400 font-medium mt-0.5 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(order.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <OrderStatusBadge status={order.status} />
                        <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm border-t border-slate-100/80 pt-3 mt-2">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 font-medium">
                          {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
                        </span>
                        <span className="text-xs text-slate-300">•</span>
                        <span className="text-xs font-semibold text-slate-600 capitalize">
                          {order.type?.toLowerCase().replace('_', ' ')}
                        </span>
                        {order.branch?.name && (
                          <>
                            <span className="text-xs text-slate-300">•</span>
                            <span className="text-xs text-slate-500 font-medium">{order.branch.name}</span>
                          </>
                        )}
                      </div>
                      <span className="font-black text-base text-slate-900">
                        ${Number(order.totalAmount).toFixed(2)}
                      </span>
                    </div>

                    {/* Cancel button */}
                    {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
                      <div className="mt-3 pt-3 border-t border-slate-100">
                        <Button
                          onClick={(e) => handleCancel(order.id, e)}
                          disabled={cancelMutation.isPending}
                          className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl px-3 h-8 text-xs font-bold w-full"
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1.5" />
                          {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Order'}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

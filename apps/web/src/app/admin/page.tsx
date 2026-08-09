'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ClipboardList, DollarSign, TrendingUp, Clock, ArrowRight, RefreshCw } from 'lucide-react';
import { useAdminRequest } from '@/hooks/useAdminRequest';
import {
  aggregateAnalytics,
  formatCurrency,
  formatDateTime,
  getErrorMessage,
  getOrderStatusLabel,
  getOrderStatusTone,
  type AdminOrder,
  type AdminOrderListResponse,
} from '@/lib/admin';

export default function AdminDashboardPage() {
  const { tenantId, headers } = useAdminRequest();

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'orders', tenantId],
    queryFn: async () => {
      return api.get<AdminOrderListResponse>('/orders?limit=50', headers);
    },
    enabled: Boolean(headers.Authorization),
  });

  const orders = React.useMemo<AdminOrder[]>(() => data?.data || [], [data]);

  const analytics = React.useMemo(
    () => aggregateAnalytics(orders, data?.total),
    [orders, data?.total],
  );

  const recentOrders = React.useMemo(
    () =>
      [...orders]
        .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
        .slice(0, 5),
    [orders],
  );

  const maxDayCount = React.useMemo(
    () => Math.max(1, ...analytics.byDay.map((d) => d.count)),
    [analytics.byDay],
  );

  const statusTotals = React.useMemo(() => {
    const total = Object.values(analytics.byStatus).reduce((sum, n) => sum + n, 0);
    return total > 0 ? total : 1;
  }, [analytics.byStatus]);

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-72 rounded-xl lg:col-span-2" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Dashboard</h1>
        <Card className="p-12 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
            <RefreshCw className="h-6 w-6 text-red-600" />
          </div>
          <p className="text-lg font-medium text-slate-900 mb-1">Could not load dashboard data</p>
          <p className="text-sm text-slate-500 mb-6">{getErrorMessage(error)}</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Merchant overview for {tenantId}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`h-4 w-4 mr-1 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          label="Total Orders"
          value={String(analytics.totalOrders)}
          hint={`${orders.length} loaded`}
          icon={<ClipboardList className="h-6 w-6 text-brand-600" />}
        />
        <StatCard
          label="Revenue"
          value={formatCurrency(analytics.totalRevenue)}
          hint="Across loaded orders"
          icon={<DollarSign className="h-6 w-6 text-emerald-600" />}
        />
        <StatCard
          label="Avg. Order Value"
          value={formatCurrency(analytics.averageOrderValue)}
          hint="Per order"
          icon={<TrendingUp className="h-6 w-6 text-blue-600" />}
        />
        <StatCard
          label="Pending Orders"
          value={String(analytics.pendingOrders)}
          hint="Awaiting confirmation"
          icon={<Clock className="h-6 w-6 text-orange-600" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Orders — Last 7 Days</h2>
          {analytics.byDay.every((d) => d.count === 0) ? (
            <p className="text-slate-500 text-center py-12">No orders in the last 7 days</p>
          ) : (
            <div className="flex items-end gap-3 h-48">
              {analytics.byDay.map((day) => (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-2 h-full">
                  <span className="text-xs font-medium text-slate-600">{day.count || ''}</span>
                  <div
                    className="w-full max-w-12 rounded-t-md bg-brand-600/80 hover:bg-brand-600 transition-colors"
                    style={{ height: `${(day.count / maxDayCount) * 100}%` }}
                  />
                  <span className="text-xs text-slate-500">{day.label}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Order Status</h2>
          {Object.keys(analytics.byStatus).length === 0 ? (
            <p className="text-slate-500 text-center py-12">No status data</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(analytics.byStatus).map(([status, count]) => (
                <div key={status}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-600">{getOrderStatusLabel(status)}</span>
                    <span className="font-medium text-slate-900">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getOrderStatusTone(status).split(' ')[0]}`}
                      style={{ width: `${(count / statusTotals) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Selling Items</h2>
          {analytics.topItems.length === 0 ? (
            <p className="text-slate-500 text-center py-12">No item sales yet</p>
          ) : (
            <div className="space-y-3">
              {analytics.topItems.map((item, index) => (
                <div key={item.name} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-medium flex items-center justify-center">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} sold · {formatCurrency(item.revenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Recent Orders</h2>
            <Link href="/admin/orders">
              <Button variant="ghost" size="sm">
                View all
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-slate-500 text-center py-12">No orders yet</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between py-3">
                  <div>
                    <Link
                      href="/admin/orders"
                      className="font-medium text-slate-900 hover:text-brand-600 transition-colors"
                    >
                      #{order.orderNumber}
                    </Link>
                    <p className="text-sm text-slate-500">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      {formatCurrency(order.totalAmount)}
                    </p>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getOrderStatusTone(order.status)}`}
                    >
                      {getOrderStatusLabel(order.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-600">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
          <p className="text-xs text-slate-400 mt-1">{hint}</p>
        </div>
        <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center">
          {icon}
        </div>
      </div>
    </Card>
  );
}

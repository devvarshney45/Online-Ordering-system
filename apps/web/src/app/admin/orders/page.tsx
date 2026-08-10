'use client';

import React, { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Eye, EyeOff, Check, X, RefreshCw, ShieldCheck, Truck, Package } from 'lucide-react';
import { useAdminRequest } from '@/hooks/useAdminRequest';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { useToast } from '@/components/ui/toast';
import {
  canUpdateOrderStatus,
  formatCurrency,
  formatDateTime,
  getErrorMessage,
  getNextOrderStatuses,
  getOrderStatusLabel,
  getOrderStatusTone,
  getOrderTypeLabel,
  type AdminOrder,
  type AdminOrderListResponse,
} from '@/lib/admin';

export default function AdminOrdersPage() {
  const { tenantId, headers } = useAdminRequest();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  useRealtimeOrders(
    tenantId,
    () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders', tenantId] });
    },
    () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders', tenantId] });
    },
  );

  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'orders', tenantId, statusFilter, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('limit', '50');
      if (statusFilter) params.set('status', statusFilter);
      if (typeFilter) params.set('type', typeFilter);
      return api.get<AdminOrderListResponse>(`/orders?${params.toString()}`, headers);
    },
    enabled: Boolean(headers.Authorization),
  });

  const orders = useMemo<AdminOrder[]>(() => data?.data || [], [data]);
  const total = data?.total || orders.length;

  const filteredOrders = useMemo(() => {
    if (!searchQuery) return orders;
    const q = searchQuery.toLowerCase();
    return orders.filter(
      (order) =>
        order.orderNumber?.toLowerCase().includes(q) ||
        order.user?.email?.toLowerCase().includes(q) ||
        `${order.user?.firstName || ''} ${order.user?.lastName || ''}`.toLowerCase().includes(q),
    );
  }, [orders, searchQuery]);

  const invalidateOrders = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'orders', tenantId] });
  };

  const statusMutation = useMutation({
    mutationFn: async ({
      orderId,
      status,
      note,
      otpCode,
    }: {
      orderId: string;
      status: string;
      note?: string;
      otpCode?: string;
    }) => {
      return api.patch(
        `/orders/${orderId}/status`,
        { status, ...(note ? { note } : {}), ...(otpCode ? { otpCode } : {}) },
        headers,
      );
    },
    onSuccess: (_data, variables) => {
      addToast({
        title: 'Order updated',
        description: `#${variables.orderId.slice(0, 8)} → ${getOrderStatusLabel(variables.status)}`,
        variant: 'success',
      });
      invalidateOrders();
    },
    onError: (err) => {
      addToast({
        title: 'Status update failed',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return api.delete(`/orders/${orderId}`, headers);
    },
    onSuccess: () => {
      addToast({ title: 'Order cancelled', variant: 'success' });
      invalidateOrders();
    },
    onError: (err) => {
      addToast({
        title: 'Cancel failed',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    },
  });

  const handleCancel = (order: AdminOrder) => {
    if (window.confirm(`Cancel order #${order.orderNumber}? This cannot be undone.`)) {
      cancelMutation.mutate(order.id as string);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <p className="text-sm text-slate-500">
            {total} order{total === 1 ? '' : 's'} · {orders.length} loaded
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`h-4 w-4 mr-1 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            placeholder="Search by order number, email or customer name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PREPARING">Preparing</option>
          <option value="READY">Ready</option>
          <option value="OUT_FOR_DELIVERY">Out for delivery</option>
          <option value="DELIVERED">Delivered</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
          aria-label="Filter by order type"
        >
          <option value="">All Types</option>
          <option value="DINE_IN">Dine-in</option>
          <option value="TAKEAWAY">Takeaway</option>
          <option value="DELIVERY">Delivery</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-12 text-center">
            <p className="text-red-600 mb-4">{getErrorMessage(error)}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            {searchQuery || statusFilter || typeFilter
              ? 'No orders match your filters'
              : 'No orders found'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Order
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Scheduled
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Total
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredOrders.map((order) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    expanded={expandedOrderId === order.id}
                    onToggle={() =>
                      setExpandedOrderId((current) =>
                        current === order.id ? null : (order.id as string),
                      )
                    }
                    onStatusChange={(status, note, otpCode) => {
                      statusMutation.mutate({ orderId: order.id as string, status, note, otpCode });
                    }}
                    onCancel={() => handleCancel(order)}
                    isWorking={statusMutation.isPending || cancelMutation.isPending}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function OrderRow({
  order,
  expanded,
  onToggle,
  onStatusChange,
  onCancel,
  isWorking,
}: {
  order: AdminOrder;
  expanded: boolean;
  onToggle: () => void;
  onStatusChange: (status: string, note?: string, otpCode?: string) => void;
  onCancel: () => void;
  isWorking: boolean;
}) {
  const [note, setNote] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const nextStatuses = getNextOrderStatuses(order.status);
  const updatable = canUpdateOrderStatus(order.status);
  const isDelivery = order.type === 'DELIVERY';

  return (
    <>
      <tr className="hover:bg-slate-50">
        <td className="px-6 py-4">
          <div>
            <p className="font-medium text-slate-900">#{order.orderNumber}</p>
            <p className="text-sm text-slate-500">{order.branch?.name || 'N/A'}</p>
          </div>
        </td>
        <td className="px-6 py-4 text-sm text-slate-600">{getOrderTypeLabel(order.type)}</td>
        <td className="px-6 py-4 text-sm text-slate-600">{formatDateTime(order.createdAt)}</td>
        <td className="px-6 py-4 text-sm text-slate-600">{formatDateTime(order.scheduledAt)}</td>
        <td className="px-6 py-4">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getOrderStatusTone(order.status)}`}
          >
            {getOrderStatusLabel(order.status)}
          </span>
        </td>
        <td className="px-6 py-4 font-medium text-slate-900">
          {formatCurrency(order.totalAmount)}
        </td>
        <td className="px-6 py-4 text-right">
          <Button variant="ghost" size="sm" onClick={onToggle}>
            {expanded ? <EyeOff className="h-4 w-4 mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
            {expanded ? 'Hide' : 'Details'}
          </Button>
        </td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={7} className="px-6 py-4 bg-slate-50/70">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">Order Details</h3>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <dt className="text-slate-500">Payment</dt>
                    <dd className="text-slate-900">{order.paymentStatus || '—'}</dd>
                    <dt className="text-slate-500">Subtotal</dt>
                    <dd className="text-slate-900">{formatCurrency(order.subtotal)}</dd>
                    <dt className="text-slate-500">Tax</dt>
                    <dd className="text-slate-900">{formatCurrency(order.taxAmount)}</dd>
                    <dt className="text-slate-500">Total</dt>
                    <dd className="font-semibold text-slate-900">
                      {formatCurrency(order.totalAmount)}
                    </dd>
                    {order.tableNumber && (
                      <>
                        <dt className="text-slate-500">Table</dt>
                        <dd className="text-slate-900">{order.tableNumber}</dd>
                      </>
                    )}
                  </dl>
                  {order.notes && (
                    <p className="text-sm text-slate-600 mt-2">Note: {order.notes}</p>
                  )}
                </div>

                {order.items && order.items.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">Items</h3>
                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div
                          key={item.menuItemId || index}
                          className="flex justify-between text-sm"
                        >
                          <span className="text-slate-700">
                            {item.quantity}x {item.menuItemName}
                          </span>
                          <span className="font-medium text-slate-900">
                            {formatCurrency(item.subtotal)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {order.statusHistory && order.statusHistory.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">Status History</h3>
                    <div className="space-y-2">
                      {order.statusHistory.map((history) => (
                        <div
                          key={history.id || `${history.status}-${history.createdAt}`}
                          className="flex items-center gap-2 text-sm"
                        >
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getOrderStatusTone(history.status)}`}
                          >
                            {getOrderStatusLabel(history.status)}
                          </span>
                          <span className="text-slate-500">
                            {formatDateTime(history.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {updatable && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">Update Status</h3>

                    {/* Status action buttons */}
                    <div className="flex flex-wrap gap-2">
                      {nextStatuses
                        .filter((status) => {
                          if (status === 'CANCELLED' || status === 'REFUNDED') return false;
                          // Only show OUT_FOR_DELIVERY for actual DELIVERY type orders
                          if (status === 'OUT_FOR_DELIVERY' && !isDelivery) return false;
                          return true;
                        })
                        .map((status) => {
                          // OTP required when a DELIVERY order goes to DELIVERED
                          const needsOtp = status === 'DELIVERED' && isDelivery;
                          return (
                            <Button
                              key={status}
                              size="sm"
                              onClick={() => {
                                if (needsOtp) {
                                  setPendingStatus(status);
                                  setOtpInput('');
                                } else {
                                  onStatusChange(status, note || undefined);
                                }
                              }}
                              disabled={isWorking}
                              className={
                                needsOtp
                                  ? 'bg-purple-600 hover:bg-purple-500 text-white'
                                  : status === 'OUT_FOR_DELIVERY'
                                  ? 'bg-blue-600 hover:bg-blue-500 text-white'
                                  : status === 'CONFIRMED'
                                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                  : ''
                              }
                            >
                              {needsOtp ? (
                                <><ShieldCheck className="h-4 w-4 mr-1" /> Deliver with OTP</>
                              ) : status === 'OUT_FOR_DELIVERY' ? (
                                <><Truck className="h-4 w-4 mr-1" /> Dispatch for Delivery</>
                              ) : status === 'COMPLETED' ? (
                                <><Package className="h-4 w-4 mr-1" /> Mark Completed</>
                              ) : status === 'DELIVERED' ? (
                                <><Check className="h-4 w-4 mr-1" /> Mark Delivered</>
                              ) : (
                                <><Check className="h-4 w-4 mr-1" /> {getOrderStatusLabel(status)}</>
                              )}
                            </Button>
                          );
                        })}
                    </div>

                    {/* Inline OTP entry for DELIVERY type orders → DELIVERED */}
                    {pendingStatus === 'DELIVERED' && isDelivery && (
                      <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-xl space-y-3">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-5 w-5 text-purple-600" />
                          <p className="text-sm font-bold text-purple-900">Enter Customer Delivery OTP</p>
                        </div>
                        <p className="text-xs text-purple-700">
                          Ask the customer for their 4-digit OTP shown on their tracking page.
                        </p>
                        <Input
                          placeholder="Enter 4-digit OTP..."
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          maxLength={4}
                          className="text-center text-2xl font-black tracking-[0.5em] h-12 border-purple-300 focus:border-purple-500"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-bold"
                            disabled={otpInput.length !== 4 || isWorking}
                            onClick={() => {
                              onStatusChange('DELIVERED', note || undefined, otpInput);
                              setPendingStatus(null);
                              setOtpInput('');
                            }}
                          >
                            <ShieldCheck className="h-4 w-4 mr-1" />
                            Verify OTP & Mark Delivered
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => { setPendingStatus(null); setOtpInput(''); }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Note input */}
                    <div className="mt-3">
                      <Label htmlFor={`note-${order.id}`} className="text-xs text-slate-500">
                        Note (optional)
                      </Label>
                      <Input
                        id={`note-${order.id}`}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="e.g. Customer requested extra sauce"
                        className="mt-1"
                      />
                    </div>

                    {/* Cancel order */}
                    {nextStatuses.includes('CANCELLED') && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3 text-red-600 border-red-200 hover:bg-red-50"
                        onClick={onCancel}
                        disabled={isWorking}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Cancel order
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

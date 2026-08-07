'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api, unwrapApiResponse } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { OrderStatusBadge } from '@/components/storefront/order-status-badge';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import { useState } from 'react';

import { useAuthStore } from '@/store/useAuthStore';

export default function OrderSuccessPage() {
  const params = useParams();
  const orderId = params.orderId as string;
  const tenantId = 'demo-gourmet';
  const [copied, setCopied] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['orders', tenantId, 'detail', orderId],
    queryFn: async () => {
      return api.get<{ data: any }>(`/orders/${orderId}`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Skeleton className="h-8 w-48 mx-auto mb-4" />
          <Skeleton className="h-4 w-64 mx-auto" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 text-lg">Order not found</p>
          <Link href="/menu">
            <Button className="mt-4">Back to Menu</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/menu"
          className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Menu
        </Link>

        <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
          <div className="text-center mb-6">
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
            <h1 className="text-2xl font-bold text-slate-900">Order Confirmed!</h1>
            <p className="text-slate-600 mt-2">Thank you for your order</p>
          </div>

          <div className="bg-slate-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Order Number</p>
                <p className="text-lg font-mono font-bold text-slate-900">{order.orderNumber}</p>
              </div>
              <button
                onClick={copyOrderNumber}
                className="p-2 text-slate-400 hover:text-slate-600"
                aria-label="Copy order number"
              >
                {copied ? (
                  <Check className="h-5 w-5 text-emerald-600" />
                ) : (
                  <Copy className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-sm text-slate-500">Status</p>
              <OrderStatusBadge status={order.status} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Payment</p>
              <p className="font-medium text-slate-900">{order.paymentStatus}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Type</p>
              <p className="font-medium text-slate-900">{order.type}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Total</p>
              <p className="font-medium text-slate-900">${Number(order.totalAmount).toFixed(2)}</p>
            </div>
          </div>

          {order.items && order.items.length > 0 && (
            <div>
              <h3 className="font-semibold text-slate-900 mb-3">Order Items</h3>
              <div className="space-y-2">
                {order.items.map((item: any) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-slate-600">
                      {item.quantity}x {item.menuItemName}
                    </span>
                    <span className="font-medium">${Number(item.subtotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4">
          <Link href="/account/orders" className="flex-1">
            <Button variant="outline" className="w-full">
              View All Orders
            </Button>
          </Link>
          <Link href="/menu" className="flex-1">
            <Button className="w-full">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

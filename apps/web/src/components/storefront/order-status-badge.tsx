'use client';

import React from 'react';
import { OrderStatus } from '@restaurant-saas/shared';

const statusStyles: Record<string, string> = {
  [OrderStatus.PENDING]: 'bg-amber-100 text-amber-900 border-amber-300',
  [OrderStatus.CONFIRMED]: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  [OrderStatus.PREPARING]: 'bg-orange-100 text-orange-900 border-orange-300 animate-pulse',
  [OrderStatus.READY]: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  [OrderStatus.OUT_FOR_DELIVERY]: 'bg-purple-100 text-purple-900 border-purple-300',
  [OrderStatus.DELIVERED]: 'bg-teal-100 text-teal-900 border-teal-300',
  [OrderStatus.COMPLETED]: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  [OrderStatus.CANCELLED]: 'bg-rose-100 text-rose-900 border-rose-300',
  [OrderStatus.REFUNDED]: 'bg-slate-100 text-slate-800 border-slate-300',
};

export function OrderStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border shadow-xs tracking-wider uppercase',
        statusStyles[status] || 'bg-slate-100 text-slate-800 border-slate-200',
      )}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
}

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(' ');
}


'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/useAuthStore';

export default function AdminSettingsPage() {
  const tenantId = 'demo-gourmet';

  const { data, isLoading } = useQuery({
    queryKey: ['tenant', tenantId],
    queryFn: async () => {
      return api.get<{ data: any }>(`/tenants/${tenantId}`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
  });
  const tenant: any = (data as any)?.data;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Settings</h1>

      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Restaurant Profile</h2>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          ) : tenant ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm text-slate-500">Restaurant Name</p>
                <p className="font-medium text-slate-900 mt-1">{tenant.name}</p>
              </div>
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm text-slate-500">Slug</p>
                <p className="font-medium text-slate-900 mt-1">{tenant.slug}</p>
              </div>
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm text-slate-500">Status</p>
                <p className="font-medium text-slate-900 mt-1">{tenant.status}</p>
              </div>
            </div>
          ) : (
            <p className="text-slate-500">Unable to load tenant profile</p>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Ordering Configuration</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-slate-900">Online Ordering</p>
                <p className="text-sm text-slate-500">Accept customer orders</p>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                Enabled
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-slate-900">Delivery</p>
                <p className="text-sm text-slate-500">Enable delivery orders</p>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                Not configured
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-slate-900">Pickup</p>
                <p className="text-sm text-slate-500">Enable pickup orders</p>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                Not configured
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Notifications & Payments</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-slate-900">Email Notifications</p>
                <p className="text-sm text-slate-500">Send order confirmations</p>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                Not connected
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-slate-900">Payment Gateway</p>
                <p className="text-sm text-slate-500">Stripe integration</p>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                Mock mode
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

'use client';

export const dynamic = 'force-dynamic';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Clock, Phone } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export default function AdminBranchesPage() {
  const tenantId = 'demo-gourmet';

  const { data, isLoading, error } = useQuery({
    queryKey: ['branches', tenantId],
    queryFn: async () => {
      return api.get<{ data: any[] }>(`/branches/tenant/${tenantId}`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
  });
  const branches: any[] = (data as any)?.data || [];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Branches</h1>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <Card className="p-6 text-center text-red-600">Failed to load branches</Card>
      ) : branches.length === 0 ? (
        <Card className="p-12 text-center text-slate-500">No branches found</Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {branches.map((branch) => (
            <Card key={branch.id} className="p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-brand-50 text-brand-700 p-2.5 rounded-lg border border-brand-100">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{branch.name}</h3>
                    <p className="text-sm text-slate-500">{branch.code}</p>
                  </div>
                </div>
                <span
                  className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                    branch.isOpen
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200',
                  )}
                >
                  {branch.isOpen ? 'Open' : 'Closed'}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>{branch.address || 'Address not configured'}</span>
                </div>
                {branch.phone && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span>{branch.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock className="h-4 w-4 text-slate-400" />
                  <span>Business hours: Not configured</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200">
                <p className="text-xs text-slate-500">
                  Delivery and pickup configuration available in future updates.
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(' ');
}

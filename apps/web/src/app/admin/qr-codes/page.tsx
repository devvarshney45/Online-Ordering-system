'use client';

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAdminRequest } from '@/hooks/useAdminRequest';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/toast';

export default function AdminQrCodesPage() {
  const { tenantId, headers } = useAdminRequest();
  const { addToast } = useToast();
  const [branchId, setBranchId] = useState('');
  const [label, setLabel] = useState('Table QR');
  const [tableNumber, setTableNumber] = useState('');

  const { data: branchesData } = useQuery({
    queryKey: ['branches', tenantId],
    queryFn: async () => api.get<{ data: { id: string; name: string; code: string }[] }>(`/branches/tenant/${tenantId}`, headers),
    enabled: Boolean(tenantId),
  });

  const branches = useMemo(() => {
    return (branchesData as any)?.data || [];
  }, [branchesData]);

  const createQr = async () => {
    if (!branchId) {
      addToast({ title: 'Select a branch', variant: 'destructive' });
      return;
    }

    try {
      const response = await api.post<{ id: string; code: string }>(
        '/qr-codes',
        { branchId, label, tableNumber: tableNumber || undefined },
        headers,
      );
      addToast({ title: 'QR code created', description: response.code, variant: 'success' });
      setLabel('Table QR');
      setTableNumber('');
    } catch (error) {
      addToast({ title: 'Failed to create QR code', description: error instanceof Error ? error.message : 'Unknown error', variant: 'destructive' });
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">QR Codes</h1>
        <p className="text-sm text-slate-500">Generate table ordering links that open the storefront with branch context.</p>
      </div>

      <Card className="max-w-2xl p-6 space-y-4">
        <div>
          <Label htmlFor="branch">Branch</Label>
          <select id="branch" value={branchId} onChange={(e) => setBranchId(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
            <option value="">Select branch</option>
            {branches.map((branch: { id: string; name: string; code: string }) => (
              <option key={branch.id} value={branch.id}>{branch.name} ({branch.code})</option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="label">Label</Label>
          <Input id="label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Table QR" />
        </div>

        <div>
          <Label htmlFor="tableNumber">Table Number</Label>
          <Input id="tableNumber" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} placeholder="A1" />
        </div>

        <Button onClick={createQr}>Create QR Code</Button>
      </Card>
    </div>
  );
}

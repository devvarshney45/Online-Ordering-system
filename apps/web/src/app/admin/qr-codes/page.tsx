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
import { Download, Printer, QrCode } from 'lucide-react';

export default function AdminQrCodesPage() {
  const { tenantId, headers } = useAdminRequest();
  const { addToast } = useToast();
  const [branchId, setBranchId] = useState('');
  const [label, setLabel] = useState('Table QR');
  const [tableNumber, setTableNumber] = useState('');
  const [createdQr, setCreatedQr] = useState<{ id: string; code: string; branchId: string } | null>(null);

  const { data: branchesData } = useQuery({
    queryKey: ['branches', tenantId],
    queryFn: async () => api.get<{ data: { id: string; name: string; code: string }[] }>(`/branches/tenant/${tenantId}`, headers),
    enabled: Boolean(tenantId),
  });

  const branches = useMemo(() => {
    return ((branchesData as any)?.data || []) as { id: string; name: string; code: string }[];
  }, [branchesData]);

  const createQr = async () => {
    if (!branchId) {
      addToast({ title: 'Select a branch', variant: 'destructive' });
      return;
    }

    try {
      const response = await api.post<{ id: string; code: string; branchId: string }>(
        '/qr-codes',
        { branchId, label, tableNumber: tableNumber || undefined },
        headers,
      );
      setCreatedQr({
        id: response.id,
        code: response.code,
        branchId: response.branchId || branchId,
      });
      addToast({ title: 'QR code created', description: response.code, variant: 'success' });
      setLabel('Table QR');
      setTableNumber('');
    } catch (error) {
      addToast({ title: 'Failed to create QR code', description: error instanceof Error ? error.message : 'Unknown error', variant: 'destructive' });
    }
  };

  const qrImageUrl = createdQr
    ? `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(`${window.location.origin}/?qrCodeId=${createdQr.id}&branchId=${createdQr.branchId}`)}`
    : null;

  const handleDownload = () => {
    if (!qrImageUrl || !createdQr) return;
    const link = document.createElement('a');
    link.href = qrImageUrl;
    link.download = `qr-${createdQr.code}.png`;
    link.click();
  };

  const handlePrint = () => {
    if (!qrImageUrl || !createdQr) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head><title>Print QR - ${createdQr.code}</title></head>
        <body style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;">
          <h2>${label} - ${branches.find(b => b.id === createdQr.branchId)?.name || 'Branch'}</h2>
          <img src="${qrImageUrl}" style="width:400px;height:400px;" />
          <p>Scan to order</p>
          <p style="font-size:12px;color:#666;">${window.location.origin}/?qrCodeId=${createdQr.id}&branchId=${createdQr.branchId}</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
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

        <Button onClick={createQr} className="w-full">
          <QrCode className="h-4 w-4 mr-2" />
          Create QR Code
        </Button>
      </Card>

      {createdQr && qrImageUrl && (
        <Card className="max-w-2xl p-6 mt-6 space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-bold text-slate-900 mb-2">QR Code Ready</h3>
            <p className="text-sm text-slate-500 mb-4">Scan to open the storefront for this branch</p>
            <div className="flex justify-center mb-4">
              <img src={qrImageUrl} alt="QR Code" className="border border-slate-200 rounded-lg shadow-sm" />
            </div>
            <p className="text-xs text-slate-500 mb-4 break-all">
              {window.location.origin}/?qrCodeId={createdQr.id}&branchId={createdQr.branchId}
            </p>
            <div className="flex gap-2 justify-center">
              <Button onClick={handleDownload} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button onClick={handlePrint} variant="outline">
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

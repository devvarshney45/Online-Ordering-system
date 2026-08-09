'use client';

import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAdminRequest } from '@/hooks/useAdminRequest';
import { api, unwrapApiResponse } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import {
  Download,
  Printer,
  QrCode as QrIcon,
  MapPin,
  Table,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export default function AdminQrCodesPage() {
  const { tenantId, headers } = useAdminRequest();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [branchId, setBranchId] = useState('');
  const [label, setLabel] = useState('Table QR');
  const [tableNumber, setTableNumber] = useState('');
  const [createdQr, setCreatedQr] = useState<{ id: string; code: string; branchId: string } | null>(
    null,
  );

  const { data: branchesData } = useQuery({
    queryKey: ['branches', tenantId],
    queryFn: async () => api.get<any[]>(`/branches/tenant/${tenantId}`, headers),
    enabled: Boolean(tenantId),
  });

  const { data: qrCodesData } = useQuery({
    queryKey: ['qr-codes', tenantId],
    queryFn: async () => api.get<any[]>('/qr-codes', headers),
    enabled: Boolean(tenantId),
  });

  const branches = useMemo(() => {
    return (unwrapApiResponse<any[]>(branchesData as any) || []) as {
      id: string;
      name: string;
      code: string;
    }[];
  }, [branchesData]);

  const qrCodes = useMemo(() => {
    return (unwrapApiResponse<any[]>(qrCodesData as any) || []) as Array<{
      id: string;
      code: string;
      branchId: string;
      label?: string;
      tableNumber?: string;
      branch?: { id: string; name: string; code: string };
    }>;
  }, [qrCodesData]);

  // Default to first branch when loaded
  React.useEffect(() => {
    if (branches.length > 0 && !branchId) {
      setBranchId(branches[0].id);
    }
  }, [branches, branchId]);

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
      await queryClient.invalidateQueries({ queryKey: ['qr-codes', tenantId] });
      addToast({ title: 'QR code created', description: response.code, variant: 'success' });
      setLabel('Table QR');
      setTableNumber('');
    } catch (error) {
      addToast({
        title: 'Failed to create QR code',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    }
  };

  const getQrUrl = (qrId: string, bId: string) => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/?qrCodeId=${qrId}&branchId=${bId}`;
  };

  const getQrImageUrl = (qrId: string, bId: string) => {
    const targetUrl = getQrUrl(qrId, bId);
    return `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(targetUrl)}`;
  };

  const handleDownload = (qrId: string, bId: string, code: string) => {
    const imgUrl = getQrImageUrl(qrId, bId);
    const link = document.createElement('a');
    link.href = imgUrl;
    link.download = `qr-${code}.png`;
    link.click();
  };

  const handlePrint = (qrId: string, bId: string, code: string, qrLabel: string) => {
    const imgUrl = getQrImageUrl(qrId, bId);
    const branchName = branches.find((b) => b.id === bId)?.name || 'Branch';
    const targetUrl = getQrUrl(qrId, bId);
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head><title>Print QR - ${code}</title></head>
        <body style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;font-family:sans-serif;">
          <h2 style="margin-bottom:4px;">${qrLabel}</h2>
          <h4 style="margin-top:0;color:#666;">${branchName}</h4>
          <img src="${imgUrl}" style="width:360px;height:360px;border:1px solid #ddd;padding:16px;border-radius:16px;" />
          <p style="font-weight:bold;margin-top:16px;">Scan with Camera to Order</p>
          <p style="font-size:11px;color:#888;">${targetUrl}</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Table QR Codes</h1>
        <p className="text-sm text-slate-500">
          Generate table ordering QR codes that link directly to branch menus.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Creator Card */}
        <Card className="p-6 space-y-4 border-slate-200/90 rounded-2xl shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <QrIcon className="h-5 w-5 text-amber-500" />
            <h2 className="font-bold text-slate-900 text-base">Generate New Table QR</h2>
          </div>

          <div>
            <Label
              htmlFor="branch"
              className="text-xs font-bold uppercase text-slate-500 mb-1 block"
            >
              Target Branch *
            </Label>
            <select
              id="branch"
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
            >
              <option value="">Select branch</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name} ({branch.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label
              htmlFor="label"
              className="text-xs font-bold uppercase text-slate-500 mb-1 block"
            >
              Label / Title
            </Label>
            <Input
              id="label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Table QR"
              className="rounded-xl"
            />
          </div>

          <div>
            <Label
              htmlFor="tableNumber"
              className="text-xs font-bold uppercase text-slate-500 mb-1 block"
            >
              Table Number
            </Label>
            <Input
              id="tableNumber"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="e.g. 01, VIP-A"
              className="rounded-xl"
            />
          </div>

          <Button
            onClick={createQr}
            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold h-11 rounded-xl shadow-md"
          >
            <QrIcon className="h-4 w-4 mr-2" />
            Create Table QR Code
          </Button>
        </Card>

        {/* Live Preview Card */}
        <Card className="p-6 border-slate-200/90 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500" />
                Active QR Preview
              </h2>
              {createdQr && (
                <span className="text-xs font-mono bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-bold">
                  {createdQr.code}
                </span>
              )}
            </div>

            {createdQr ? (
              <div className="text-center space-y-3">
                <div className="flex justify-center">
                  <img
                    src={getQrImageUrl(createdQr.id, createdQr.branchId)}
                    alt="QR Code"
                    className="w-48 h-48 border border-slate-200 rounded-2xl p-2 shadow-md bg-white"
                  />
                </div>
                <p className="text-xs text-slate-500 break-all px-4 font-mono">
                  {getQrUrl(createdQr.id, createdQr.branchId)}
                </p>
              </div>
            ) : (
              <div className="text-center py-12 space-y-2">
                <QrIcon className="h-16 w-16 text-slate-200 mx-auto" />
                <p className="font-bold text-slate-700 text-sm">No QR generated yet</p>
                <p className="text-xs text-slate-400">
                  Fill in the form on the left to generate a printable QR code for any branch table.
                </p>
              </div>
            )}
          </div>

          {createdQr && (
            <div className="flex gap-2 pt-4 border-t border-slate-100 mt-4">
              <Button
                onClick={() => handleDownload(createdQr.id, createdQr.branchId, createdQr.code)}
                variant="outline"
                className="flex-1 rounded-xl"
              >
                <Download className="h-4 w-4 mr-1.5" />
                Download PNG
              </Button>
              <Button
                onClick={() => handlePrint(createdQr.id, createdQr.branchId, createdQr.code, label)}
                variant="outline"
                className="flex-1 rounded-xl"
              >
                <Printer className="h-4 w-4 mr-1.5" />
                Print Sign
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Preset / Sample Table QR Directory */}
      <Card className="p-6 border-slate-200/90 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Table className="h-5 w-5 text-amber-500" />
            <h2 className="font-bold text-slate-900 text-base">Saved QR Codes</h2>
          </div>
          <span className="text-xs text-slate-500">
            {qrCodes.length} code{qrCodes.length === 1 ? '' : 's'} loaded
          </span>
        </div>

        {qrCodes.length === 0 ? (
          <div className="p-12 text-center bg-slate-50 rounded-2xl border border-slate-200">
            <p className="font-semibold text-slate-900">No QR codes created yet.</p>
            <p className="text-sm text-slate-500 mt-2">
              Create a branch QR code above to generate a real record backed by the API.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {qrCodes.map((item) => (
              <div
                key={item.id}
                className="border border-slate-200 rounded-xl p-4 flex flex-col items-center text-center bg-slate-50/50 hover:bg-white hover:shadow-md transition-all"
              >
                <img
                  src={getQrImageUrl(item.id, item.branchId)}
                  alt={item.code}
                  className="w-28 h-28 border border-slate-200 rounded-lg p-1 bg-white mb-3"
                />
                <span className="font-bold text-slate-900 text-sm">{item.label || item.code}</span>
                <span className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3 w-3 text-amber-500" /> {item.branch?.name || item.branchId}
                </span>
                {item.tableNumber ? (
                  <span className="text-[11px] text-slate-500 mt-1">Table {item.tableNumber}</span>
                ) : null}
                <div className="flex gap-2 mt-3 w-full">
                  <a
                    href={`/?qrCodeId=${item.id}&branchId=${item.branchId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 text-[11px] font-bold text-slate-700 hover:text-amber-600 bg-white border border-slate-200 rounded-lg py-1.5 flex items-center justify-center gap-1"
                  >
                    <ExternalLink className="h-3 w-3" /> Scan / Test
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

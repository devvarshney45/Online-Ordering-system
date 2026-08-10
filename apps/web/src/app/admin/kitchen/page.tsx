'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Utensils,
  Clock,
  CheckCircle2,
  RefreshCw,
  Flame,
  ChefHat,
  AlertCircle,
  Timer,
} from 'lucide-react';
import { useAdminRequest } from '@/hooks/useAdminRequest';

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; border: string }
> = {
  PENDING: {
    label: 'PENDING',
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/40',
  },
  CONFIRMED: {
    label: 'CONFIRMED',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/40',
  },
  PREPARING: {
    label: 'COOKING 🔥',
    color: 'text-amber-400',
    bg: 'bg-amber-500/20',
    border: 'border-amber-500/50',
  },
  READY: {
    label: 'READY ✓',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/20',
    border: 'border-emerald-500/50',
  },
};

export default function KitchenPage() {
  const { headers } = useAdminRequest();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const { addToast } = useToast();

  const fetchKitchenTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: any[] }>(`/orders?limit=100`, headers);
      const all: any[] = (res as any)?.data || [];
      // Kitchen only sees CONFIRMED, PREPARING, READY (not PENDING - admin confirms first)
      const active = all.filter((o: any) =>
        ['CONFIRMED', 'PREPARING', 'READY'].includes(o.status),
      );
      // Sort: PREPARING first (urgent), then CONFIRMED, then READY
      const priority: Record<string, number> = { PREPARING: 0, CONFIRMED: 1, READY: 2 };
      active.sort(
        (a, b) =>
          (priority[a.status] ?? 3) - (priority[b.status] ?? 3) ||
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
      setOrders(active);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKitchenTickets();
    const interval = setInterval(fetchKitchenTickets, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (orderId: string, newStatus: string, currentStatus: string) => {
    // Guard: validate allowed kitchen transitions
    const kitchenTransitions: Record<string, string> = {
      CONFIRMED: 'PREPARING',
      PREPARING: 'READY',
    };
    const allowed = kitchenTransitions[currentStatus];
    if (!allowed || allowed !== newStatus) {
      addToast({
        title: 'Invalid action',
        description: `Kitchen cannot change ${currentStatus} → ${newStatus}`,
        variant: 'destructive',
      });
      return;
    }

    setUpdating(orderId);
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus }, headers);
      addToast({
        title: newStatus === 'PREPARING' ? '🔥 Cooking started!' : '✅ Order marked Ready!',
        description: `Order status updated to ${newStatus}`,
        variant: 'success',
      });
      await fetchKitchenTickets();
    } catch (err: any) {
      addToast({
        title: 'Failed to update order',
        description: err?.message || 'An error occurred',
        variant: 'destructive',
      });
    } finally {
      setUpdating(null);
    }
  };

  const elapsedMinutes = (createdAt: string) =>
    Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);

  const counts = {
    CONFIRMED: orders.filter((o) => o.status === 'CONFIRMED').length,
    PREPARING: orders.filter((o) => o.status === 'PREPARING').length,
    READY: orders.filter((o) => o.status === 'READY').length,
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-amber-400 tracking-tight flex items-center gap-2">
            <Flame className="h-6 w-6 text-rose-500" />
            Kitchen Display System (KDS Live Queue)
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Live kitchen prep tickets and cooking station workflow updates.
          </p>
        </div>
        <Button
          onClick={fetchKitchenTickets}
          variant="outline"
          size="sm"
          className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700 gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Auto-Sync Active
        </Button>
      </div>

      {/* Status Summary Bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { key: 'CONFIRMED', label: 'Waiting to Cook', icon: ChefHat, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/30' },
          { key: 'PREPARING', label: 'Cooking Now', icon: Flame, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
          { key: 'READY', label: 'Ready for Pickup', icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
        ].map(({ key, label, icon: Icon, color, bg }) => (
          <div key={key} className={`rounded-xl border p-3 text-center ${bg}`}>
            <Icon className={`h-5 w-5 mx-auto mb-1 ${color}`} />
            <p className={`text-2xl font-black ${color}`}>{counts[key as keyof typeof counts]}</p>
            <p className="text-[11px] text-slate-400 font-medium">{label}</p>
          </div>
        ))}
      </div>

      {/* Kitchen Flow Guide */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-xs text-slate-400 flex items-center gap-3">
        <AlertCircle className="h-4 w-4 text-amber-400 flex-shrink-0" />
        <span>
          <span className="text-white font-bold">Kitchen Workflow: </span>
          Admin confirms order →{' '}
          <span className="text-indigo-300 font-bold">Kitchen clicks "Start Cooking" (CONFIRMED)</span> →
          Kitchen cooks →{' '}
          <span className="text-emerald-300 font-bold">Kitchen clicks "Mark Ready" (PREPARING)</span> →
          Admin dispatches delivery or marks complete.
        </span>
      </div>

      {loading ? (
        <p className="text-xs text-slate-400 text-center py-12">Loading kitchen tickets...</p>
      ) : orders.length === 0 ? (
        <Card className="p-12 text-center bg-slate-800/80 border-slate-700 text-slate-400">
          <Utensils className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <p className="font-bold text-slate-300">Kitchen Queue Clean!</p>
          <p className="text-xs text-slate-500 mt-1">
            No active cooking tickets. Waiting for admin to confirm orders.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {orders.map((order) => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.CONFIRMED;
            const elapsed = elapsedMinutes(order.createdAt);
            const isUrgent = elapsed > 15 && order.status !== 'READY';
            const isBusy = updating === order.id;

            return (
              <Card
                key={order.id}
                className={`p-5 bg-slate-800 rounded-2xl flex flex-col justify-between shadow-xl border-2 ${
                  isUrgent ? 'border-red-500/60 animate-pulse' : cfg.border
                }`}
              >
                <div>
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-3">
                    <div>
                      <span className="font-black text-lg text-amber-400 block">
                        #{order.orderNumber}
                      </span>
                      <span className="text-xs text-slate-400 uppercase font-bold">
                        {order.type?.replace('_', ' ')}
                        {order.tableNumber ? ` • Table ${order.tableNumber}` : ''}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${cfg.bg} ${cfg.color} ${cfg.border}`}
                    >
                      {cfg.label}
                    </span>
                  </div>

                  {/* Elapsed time */}
                  <div className={`flex items-center gap-1.5 text-xs mb-3 ${isUrgent ? 'text-red-400 font-bold' : 'text-slate-500'}`}>
                    <Timer className="h-3.5 w-3.5" />
                    {elapsed} min ago
                    {isUrgent && ' ⚠️ Overdue!'}
                  </div>

                  {/* Items */}
                  <div className="space-y-2 mb-4">
                    {order.items?.map((item: any, idx: number) => (
                      <div
                        key={item.id || idx}
                        className="flex justify-between items-start text-xs font-bold text-slate-200 bg-slate-900/60 p-2.5 rounded-lg"
                      >
                        <span>
                          {item.quantity}x {item.menuItemName}
                        </span>
                        {item.notes && (
                          <span className="text-amber-400 text-[10px] ml-2">📝 {item.notes}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons — role-specific per status */}
                <div className="pt-3 border-t border-slate-700">
                  {order.status === 'CONFIRMED' && (
                    <Button
                      size="sm"
                      onClick={() => updateStatus(order.id, 'PREPARING', order.status)}
                      disabled={isBusy}
                      className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs h-10"
                    >
                      <Flame className="h-4 w-4 mr-1.5" />
                      {isBusy ? 'Updating...' : 'Start Cooking'}
                    </Button>
                  )}

                  {order.status === 'PREPARING' && (
                    <Button
                      size="sm"
                      onClick={() => updateStatus(order.id, 'READY', order.status)}
                      disabled={isBusy}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs h-10"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1.5" />
                      {isBusy ? 'Updating...' : 'Mark Order Ready'}
                    </Button>
                  )}

                  {order.status === 'READY' && (
                    <div className="flex items-center justify-center gap-2 py-2 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="text-xs font-bold text-emerald-400">
                        Ready — Awaiting admin dispatch
                      </span>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { api, unwrapApiResponse } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Utensils, Clock, CheckCircle2, RefreshCw, Flame } from 'lucide-react';

export default function KitchenPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchKitchenTickets = async () => {
    setLoading(true);
    try {
      const response = await api.get<{ data: any[]; total: number; page: number; limit: number }>(
        `/orders?limit=50`,
      );
      const payload = unwrapApiResponse(response) || response;
      const tickets = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
      const activeTickets = tickets.filter((o: any) =>
        ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'].includes(o.status),
      );
      setOrders(activeTickets);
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

  const updateStatus = async (orderId: string, status: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      addToast({ title: `Order status changed to ${status}`, variant: 'success' });
      fetchKitchenTickets();
    } catch (err: any) {
      addToast({
        title: 'Failed to update order',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen bg-slate-900 text-white">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-amber-400 tracking-tight flex items-center gap-2">
            <Flame className="h-6 w-6 text-rose-500" />
            Kitchen Display System (KDS Live Queue)
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            Live kitchen prep tickets and cooking station workflow updates.
          </p>
        </div>
        <Button
          onClick={fetchKitchenTickets}
          variant="outline"
          size="sm"
          className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700 gap-2"
        >
          <RefreshCw className="h-4 w-4" /> Auto-Sync Active
        </Button>
      </div>

      {loading ? (
        <p className="text-xs text-slate-400">Loading kitchen tickets...</p>
      ) : orders.length === 0 ? (
        <Card className="p-12 text-center bg-slate-800/80 border-slate-700 text-slate-400">
          <Utensils className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <p className="font-bold text-slate-300">Kitchen Queue Clean!</p>
          <p className="text-xs text-slate-500 mt-1">
            No active cooking tickets currently pending.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map((order) => (
            <Card
              key={order.id}
              className="p-5 bg-slate-800 border-2 border-slate-700 rounded-2xl flex flex-col justify-between shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-3">
                  <div>
                    <span className="font-black text-lg text-amber-400 block">
                      #{order.orderNumber}
                    </span>
                    <span className="text-xs text-slate-400 uppercase font-bold">
                      {order.type.replace('_', ' ')}{' '}
                      {order.tableNumber ? `• Table ${order.tableNumber}` : ''}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      order.status === 'PREPARING'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                        : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/50'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                {/* Items */}
                <div className="space-y-2 mb-4">
                  {order.items?.map((item: any) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-start text-xs font-bold text-slate-200 bg-slate-900/60 p-2 rounded-lg"
                    >
                      <span>
                        {item.quantity}x {item.menuItemName}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-700">
                {order.status !== 'PREPARING' && (
                  <Button
                    size="sm"
                    onClick={() => updateStatus(order.id, 'PREPARING')}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                  >
                    Start Cooking
                  </Button>
                )}
                {order.status === 'PREPARING' && (
                  <Button
                    size="sm"
                    onClick={() => updateStatus(order.id, 'READY')}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs col-span-2"
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1" /> Mark Order Ready
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

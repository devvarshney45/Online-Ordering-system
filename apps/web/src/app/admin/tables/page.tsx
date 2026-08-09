'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Utensils, Calendar, Plus, RefreshCw, CheckCircle2, Clock, Users } from 'lucide-react';

export default function TablesPage() {
  const [tables, setTables] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTableNum, setNewTableNum] = useState('');
  const [capacity, setCapacity] = useState('4');
  const { addToast } = useToast();

  const branchId = 'b1111111-1111-1111-1111-111111111111';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tData, rData] = await Promise.all([
        api.get<any[]>(`/tables/branch/${branchId}`),
        api.get<any[]>(`/tables/reservations/branch/${branchId}`),
      ]);
      setTables(tData || []);
      setReservations(rData || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNum) return;
    try {
      await api.post(`/tables/branch/${branchId}`, {
        tableNumber: newTableNum,
        capacity: parseInt(capacity, 10) || 4,
      });
      addToast({ title: 'Table created successfully', variant: 'success' });
      setNewTableNum('');
      fetchData();
    } catch (err: any) {
      addToast({
        title: 'Failed to create table',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const toggleTableStatus = async (tableId: string, currentStatus: string) => {
    const nextStatus =
      currentStatus === 'VACANT'
        ? 'OCCUPIED'
        : currentStatus === 'OCCUPIED'
          ? 'RESERVED'
          : 'VACANT';
    try {
      await api.patch(`/tables/${tableId}/status`, { status: nextStatus });
      addToast({ title: `Table status updated to ${nextStatus}`, variant: 'success' });
      fetchData();
    } catch (err: any) {
      addToast({
        title: 'Failed to update table',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Utensils className="h-6 w-6 text-amber-500" />
            Tables & Floor Plan Management
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Manage table capacities, floor layout availability, and guest table reservations.
          </p>
        </div>
        <Button onClick={fetchData} variant="outline" size="sm" className="gap-2">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Add Table Form */}
      <Card className="p-4 bg-white shadow-sm border border-slate-200">
        <h2 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
          <Plus className="h-4 w-4 text-emerald-600" /> Add New Table
        </h2>
        <form onSubmit={handleCreateTable} className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Table Number (e.g. T-12)"
            value={newTableNum}
            onChange={(e) => setNewTableNum(e.target.value)}
            className="w-48"
          />
          <Input
            type="number"
            placeholder="Capacity (Seats)"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="w-36"
          />
          <Button
            type="submit"
            className="bg-amber-400 text-slate-950 hover:bg-amber-500 font-bold"
          >
            Create Table
          </Button>
        </form>
      </Card>

      {/* Tables Floor View */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-3">Live Table Status Overview</h2>
        {loading ? (
          <p className="text-xs text-slate-500">Loading tables...</p>
        ) : tables.length === 0 ? (
          <Card className="p-6 text-center text-slate-500 text-sm">
            No tables created yet. Add a table above.
          </Card>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {tables.map((t) => (
              <Card
                key={t.id}
                onClick={() => toggleTableStatus(t.id, t.status)}
                className={`p-4 border-2 cursor-pointer transition-all hover:scale-105 ${
                  t.status === 'VACANT'
                    ? 'border-emerald-500 bg-emerald-50/50'
                    : t.status === 'OCCUPIED'
                      ? 'border-rose-500 bg-rose-50/50'
                      : 'border-amber-500 bg-amber-50/50'
                }`}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-black text-base text-slate-900">{t.tableNumber}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-white border shadow-xs">
                    {t.status}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-600 font-medium">
                  <Users className="h-3.5 w-3.5" />
                  <span>{t.capacity} Seats</span>
                </div>
                <p className="text-[9px] text-slate-400 mt-2 font-mono">Click to toggle status</p>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Reservations List */}
      <div className="pt-4">
        <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-indigo-600" /> Booked Reservations
        </h2>
        <Card className="p-4 bg-white border border-slate-200">
          {reservations.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">No active guest reservations.</p>
          ) : (
            <div className="space-y-3">
              {reservations.map((r) => (
                <div
                  key={r.id}
                  className="p-3 border border-slate-100 rounded-xl bg-slate-50 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {r.customerName} ({r.guestCount} guests)
                    </p>
                    <p className="text-xs text-slate-500">
                      {r.customerPhone} • {r.customerEmail}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-indigo-600 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />{' '}
                      {new Date(r.reservationTime).toLocaleString()}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 ml-2">
                      {r.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

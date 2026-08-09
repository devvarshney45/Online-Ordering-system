'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Clock, DollarSign, UserCheck, RefreshCw } from 'lucide-react';

export default function ShiftsPage() {
  const [activeShifts, setActiveShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [floatAmount, setFloatAmount] = useState('100');
  const { addToast } = useToast();

  const branchId = 'b1111111-1111-1111-1111-111111111111';

  const fetchData = async () => {
    setLoading(true);
    try {
      const sData = await api.get<any[]>(`/shifts/active/branch/${branchId}`);
      setActiveShifts(sData || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleClockIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName) return;
    try {
      await api.post('/shifts/clock-in', {
        branchId,
        userId: 'u-' + Date.now(),
        userName,
      });
      addToast({ title: `${userName} clocked in successfully`, variant: 'success' });
      setUserName('');
      fetchData();
    } catch (err: any) {
      addToast({ title: 'Clock in failed', description: err.message, variant: 'destructive' });
    }
  };

  const handleClockOut = async (shiftId: string, name: string) => {
    try {
      await api.patch(`/shifts/${shiftId}/clock-out`, { notes: 'Shift completed cleanly' });
      addToast({ title: `${name} clocked out`, variant: 'success' });
      fetchData();
    } catch (err: any) {
      addToast({ title: 'Clock out failed', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Clock className="h-6 w-6 text-amber-500" />
            Employee Shifts & Cash Reconciliation
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Staff shift attendance clock-in/out and cashier opening/closing drawer reconciliation.
          </p>
        </div>
        <Button onClick={fetchData} variant="outline" size="sm" className="gap-2">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Clock In Form */}
      <Card className="p-4 bg-white shadow-sm border border-slate-200">
        <h2 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-emerald-600" /> Employee Shift Clock-In
        </h2>
        <form onSubmit={handleClockIn} className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Staff Member Name (e.g. Sarah Miller)"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="w-64"
          />
          <Button
            type="submit"
            className="bg-amber-400 text-slate-950 hover:bg-amber-500 font-bold"
          >
            Clock In Now
          </Button>
        </form>
      </Card>

      {/* Active Shifts List */}
      <Card className="p-4 bg-white border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-3">On-Duty Active Staff Shifts</h2>
        {loading ? (
          <p className="text-xs text-slate-500">Loading active shifts...</p>
        ) : activeShifts.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">
            No staff members currently clocked in.
          </p>
        ) : (
          <div className="space-y-3">
            {activeShifts.map((s) => (
              <div
                key={s.id}
                className="p-3 border border-slate-100 rounded-xl bg-slate-50 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">{s.userName}</p>
                  <p className="text-xs text-slate-500">
                    Clocked in: {new Date(s.clockIn).toLocaleTimeString()}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleClockOut(s.id, s.userName)}
                  className="font-bold text-xs"
                >
                  Clock Out
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

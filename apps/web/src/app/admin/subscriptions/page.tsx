'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldAlert, CheckCircle2, Zap, Crown } from 'lucide-react';

export default function SubscriptionsPage() {
  const [sub, setSub] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchSub = async () => {
    setLoading(true);
    try {
      const data = await api.get<any>('/subscriptions/my-plan');
      setSub(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSub();
  }, []);

  const changePlan = async (planName: 'FREE' | 'PRO' | 'ENTERPRISE') => {
    try {
      const updated = await api.patch<any>('/subscriptions/change-plan', { planName });
      setSub(updated);
      addToast({ title: `Subscription changed to ${planName}`, variant: 'success' });
    } catch (err: any) {
      addToast({ title: 'Plan change failed', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-amber-500" />
          SaaS Subscription & Plan Management
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          Manage restaurant SaaS plan subscription tier, branch limits, and features.
        </p>
      </div>

      {sub && (
        <Card className="p-4 bg-amber-500/10 border-2 border-amber-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-amber-800 uppercase tracking-widest block">
              Active Plan
            </span>
            <h2 className="text-xl font-black text-slate-900">{sub.planName} PLAN</h2>
            <p className="text-xs text-slate-600 font-medium">
              ${Number(sub.pricePerMonth).toFixed(2)}/mo • Up to {sub.maxBranches} branches • Max{' '}
              {sub.maxOrdersPerMonth.toLocaleString()} orders/mo
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-emerald-500 text-white font-black text-xs uppercase">
              {sub.status}
            </span>
          </div>
        </Card>
      )}

      {/* Plan Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {/* FREE */}
        <Card
          className={`p-6 border-2 flex flex-col justify-between ${sub?.planName === 'FREE' ? 'border-amber-500 bg-amber-50/20' : 'border-slate-200 bg-white'}`}
        >
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Zap className="h-5 w-5 text-slate-500" /> Starter Free
            </h3>
            <p className="text-3xl font-black text-slate-900 mt-2">
              $0<span className="text-xs text-slate-500 font-normal">/mo</span>
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> 1 Branch Location
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> 500 Orders / Month
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Basic POS & Menu
              </li>
            </ul>
          </div>
          <Button
            onClick={() => changePlan('FREE')}
            variant={sub?.planName === 'FREE' ? 'outline' : 'default'}
            disabled={sub?.planName === 'FREE'}
            className="mt-6 w-full font-bold"
          >
            {sub?.planName === 'FREE' ? 'Current Plan' : 'Switch to Free'}
          </Button>
        </Card>

        {/* PRO */}
        <Card
          className={`p-6 border-2 relative flex flex-col justify-between ${sub?.planName === 'PRO' ? 'border-amber-500 bg-amber-50/30 shadow-lg' : 'border-amber-400 bg-white'}`}
        >
          <div className="absolute -top-3 right-4 bg-amber-500 text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-md">
            POPULAR
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" /> Professional
            </h3>
            <p className="text-3xl font-black text-slate-900 mt-2">
              $99<span className="text-xs text-slate-500 font-normal">/mo</span>
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Up to 5 Branch Locations
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> 5,000 Orders / Month
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Full KDS & Delivery OTP
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Inventory & Stock Alerts
              </li>
            </ul>
          </div>
          <Button
            onClick={() => changePlan('PRO')}
            variant={sub?.planName === 'PRO' ? 'outline' : 'default'}
            disabled={sub?.planName === 'PRO'}
            className="mt-6 w-full font-bold bg-amber-400 text-slate-950 hover:bg-amber-500"
          >
            {sub?.planName === 'PRO' ? 'Current Plan' : 'Upgrade to Pro'}
          </Button>
        </Card>

        {/* ENTERPRISE */}
        <Card
          className={`p-6 border-2 flex flex-col justify-between ${sub?.planName === 'ENTERPRISE' ? 'border-amber-500 bg-amber-50/20' : 'border-slate-200 bg-white'}`}
        >
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-indigo-600" /> Enterprise Chain
            </h3>
            <p className="text-3xl font-black text-slate-900 mt-2">
              $299<span className="text-xs text-slate-500 font-normal">/mo</span>
            </p>
            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Up to 50 Branch Locations
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> 50,000 Orders / Month
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Advanced Analytics & ERP
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> 24/7 Dedicated Support
              </li>
            </ul>
          </div>
          <Button
            onClick={() => changePlan('ENTERPRISE')}
            variant={sub?.planName === 'ENTERPRISE' ? 'outline' : 'default'}
            disabled={sub?.planName === 'ENTERPRISE'}
            className="mt-6 w-full font-bold"
          >
            {sub?.planName === 'ENTERPRISE' ? 'Current Plan' : 'Upgrade to Enterprise'}
          </Button>
        </Card>
      </div>
    </div>
  );
}

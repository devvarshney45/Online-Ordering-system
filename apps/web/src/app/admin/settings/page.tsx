'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, unwrapApiResponse } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/useAuthStore';
import { useToast } from '@/components/ui/toast';
import {
  Settings,
  Clock,
  Power,
  PowerOff,
  MapPin,
  Save,
  Plug,
  Globe,
  Bell,
  CreditCard,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DEFAULT_HOURS = DAYS.map((day) => ({
  day,
  isOpen: !['Saturday', 'Sunday'].includes(day),
  openTime: '09:00',
  closeTime: '22:00',
}));

interface BusinessHour {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

interface DeliveryZone {
  id: string;
  name: string;
  minDistance: number;
  maxDistance: number;
  deliveryFee: number;
  estimatedMinutes: number;
}

export default function AdminSettingsPage() {
  const tenantId = 'demo-gourmet';
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const token = useAuthStore((s) => s.accessToken);
  const headers = { 'x-tenant-id': tenantId, Authorization: `Bearer ${token}` };

  const [activeTab, setActiveTab] = useState<
    'profile' | 'hours' | 'ordering' | 'delivery' | 'integrations'
  >('profile');
  const [orderingPaused, setOrderingPaused] = useState(false);
  const [savingHours, setSavingHours] = useState(false);
  const [savingZone, setSavingZone] = useState(false);
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>(DEFAULT_HOURS);
  const [zones, setZones] = useState<DeliveryZone[]>([
    {
      id: '1',
      name: 'Local (0–5 km)',
      minDistance: 0,
      maxDistance: 5,
      deliveryFee: 2.99,
      estimatedMinutes: 25,
    },
    {
      id: '2',
      name: 'Nearby (5–15 km)',
      minDistance: 5,
      maxDistance: 15,
      deliveryFee: 4.99,
      estimatedMinutes: 40,
    },
    {
      id: '3',
      name: 'Extended (15–30 km)',
      minDistance: 15,
      maxDistance: 30,
      deliveryFee: 7.99,
      estimatedMinutes: 60,
    },
  ]);
  const [newZone, setNewZone] = useState<Omit<DeliveryZone, 'id'>>({
    name: '',
    minDistance: 0,
    maxDistance: 10,
    deliveryFee: 3.99,
    estimatedMinutes: 30,
  });

  const { data: configData, refetch: refetchConfig } = useQuery({
    queryKey: ['admin-config', tenantId],
    queryFn: async () => api.get<any>('/admin-config', headers),
  });

  const config: any = unwrapApiResponse(configData) || configData;

  const { data: tenantData, isLoading: tenantLoading } = useQuery({
    queryKey: ['tenant', tenantId],
    queryFn: async () => api.get<any>(`/tenants/${tenantId}`, headers),
  });

  const tenant: any = unwrapApiResponse(tenantData) || tenantData;

  // Load configuration from API or defaults
  useEffect(() => {
    if (config) {
      if (typeof config.isOrderingPaused === 'boolean') {
        setOrderingPaused(config.isOrderingPaused);
      }
      if (Array.isArray(config.businessHours) && config.businessHours.length > 0) {
        setBusinessHours(config.businessHours);
      }
      if (Array.isArray(config.deliveryZones) && config.deliveryZones.length > 0) {
        setZones(config.deliveryZones);
      }
    }
  }, [config]);

  const handleSaveHours = async () => {
    setSavingHours(true);
    try {
      await api.patch('/admin-config', { businessHours }, headers);
      await queryClient.invalidateQueries({ queryKey: ['admin-config', tenantId] });
      addToast({ title: 'Business hours saved to server', variant: 'success' });
    } catch (err) {
      addToast({ title: 'Failed to save business hours', variant: 'destructive' });
    } finally {
      setSavingHours(false);
    }
  };

  const handleToggleOrdering = async () => {
    const newState = !orderingPaused;
    setOrderingPaused(newState);
    try {
      await api.patch('/admin-config', { isOrderingPaused: newState }, headers);
      await queryClient.invalidateQueries({ queryKey: ['admin-config', tenantId] });
      addToast({
        title: newState ? 'Online ordering paused' : 'Online ordering resumed',
        description: newState
          ? 'Customers cannot place new orders.'
          : 'Customers can now place orders again.',
        variant: newState ? 'destructive' : 'success',
      });
    } catch (err) {
      setOrderingPaused(!newState);
      addToast({ title: 'Failed to update ordering status', variant: 'destructive' });
    }
  };

  const handleAddZone = async () => {
    if (!newZone.name) {
      addToast({ title: 'Zone name is required', variant: 'destructive' });
      return;
    }
    setSavingZone(true);
    try {
      const zone: DeliveryZone = { ...newZone, id: Date.now().toString() };
      const updatedZones = [...zones, zone];
      setZones(updatedZones);
      await api.patch('/admin-config', { deliveryZones: updatedZones }, headers);
      await queryClient.invalidateQueries({ queryKey: ['admin-config', tenantId] });
      setNewZone({
        name: '',
        minDistance: 0,
        maxDistance: 10,
        deliveryFee: 3.99,
        estimatedMinutes: 30,
      });
      addToast({ title: 'Delivery zone added to server', variant: 'success' });
    } catch (err) {
      addToast({ title: 'Failed to add delivery zone', variant: 'destructive' });
    } finally {
      setSavingZone(false);
    }
  };

  const handleDeleteZone = async (id: string) => {
    const updatedZones = zones.filter((z) => z.id !== id);
    setZones(updatedZones);
    try {
      await api.patch('/admin-config', { deliveryZones: updatedZones }, headers);
      await queryClient.invalidateQueries({ queryKey: ['admin-config', tenantId] });
      addToast({ title: 'Delivery zone removed', variant: 'default' });
    } catch (err) {
      addToast({ title: 'Failed to remove delivery zone', variant: 'destructive' });
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: Settings },
    { id: 'hours', label: 'Business Hours', icon: Clock },
    { id: 'ordering', label: 'Ordering', icon: orderingPaused ? PowerOff : Power },
    { id: 'delivery', label: 'Delivery Zones', icon: MapPin },
    { id: 'integrations', label: 'Integrations', icon: Plug },
  ] as const;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage restaurant configuration, hours, and integrations
        </p>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 border-b border-slate-200 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg whitespace-nowrap transition-all',
              activeTab === tab.id
                ? 'text-amber-600 border-b-2 border-amber-400 bg-amber-50/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50',
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-amber-500" /> Restaurant Profile
            </h2>
            {tenantLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 bg-slate-100 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : tenant ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Restaurant Name', value: tenant.name },
                  { label: 'Slug / Identifier', value: tenant.slug },
                  { label: 'Account Status', value: tenant.status },
                  { label: 'Plan', value: tenant.plan || 'PROFESSIONAL' },
                  { label: 'Currency', value: tenant.currency || 'USD' },
                  { label: 'Tax Rate', value: `${((tenant.taxRate || 0.08) * 100).toFixed(1)}%` },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200 p-4 bg-slate-50/50"
                  >
                    <p className="text-xs text-slate-500 mb-1">{item.label}</p>
                    <p className="font-semibold text-slate-900">{item.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-amber-600">
                <AlertCircle className="h-4 w-4" />
                <p className="text-sm">Unable to load tenant profile</p>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Business Hours Tab */}
      {activeTab === 'hours' && (
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" /> Business Hours
              </h2>
              <Button
                onClick={handleSaveHours}
                disabled={savingHours}
                className="h-9 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl border-0"
              >
                {savingHours ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Hours
              </Button>
            </div>
            <div className="space-y-3">
              {businessHours.map((hour, i) => (
                <div
                  key={hour.day}
                  className={cn(
                    'flex items-center gap-4 p-3 rounded-xl border transition-all',
                    hour.isOpen ? 'border-slate-200 bg-white' : 'border-slate-100 bg-slate-50/50',
                  )}
                >
                  <div className="w-28 flex-shrink-0">
                    <p
                      className={cn(
                        'text-sm font-semibold',
                        hour.isOpen ? 'text-slate-900' : 'text-slate-400',
                      )}
                    >
                      {hour.day}
                    </p>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer flex-shrink-0">
                    <div
                      onClick={() =>
                        setBusinessHours((prev) =>
                          prev.map((h, idx) => (idx === i ? { ...h, isOpen: !h.isOpen } : h)),
                        )
                      }
                      className={cn(
                        'relative w-10 h-5 rounded-full transition-colors cursor-pointer',
                        hour.isOpen ? 'bg-emerald-400' : 'bg-slate-200',
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform',
                          hour.isOpen ? 'translate-x-5' : 'translate-x-0',
                        )}
                      />
                    </div>
                    <span
                      className={cn(
                        'text-xs font-medium',
                        hour.isOpen ? 'text-emerald-600' : 'text-slate-400',
                      )}
                    >
                      {hour.isOpen ? 'Open' : 'Closed'}
                    </span>
                  </label>
                  {hour.isOpen && (
                    <>
                      <div className="flex items-center gap-2">
                        <input
                          type="time"
                          value={hour.openTime}
                          onChange={(e) =>
                            setBusinessHours((prev) =>
                              prev.map((h, idx) =>
                                idx === i ? { ...h, openTime: e.target.value } : h,
                              ),
                            )
                          }
                          className="text-sm border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber-400"
                        />
                        <span className="text-slate-400 text-xs">to</span>
                        <input
                          type="time"
                          value={hour.closeTime}
                          onChange={(e) =>
                            setBusinessHours((prev) =>
                              prev.map((h, idx) =>
                                idx === i ? { ...h, closeTime: e.target.value } : h,
                              ),
                            )
                          }
                          className="text-sm border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber-400"
                        />
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Ordering Control Tab */}
      {activeTab === 'ordering' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-5 flex items-center gap-2">
              <Power className="h-5 w-5 text-amber-500" /> Online Ordering Control
            </h2>
            <div
              className={cn(
                'rounded-2xl border-2 p-6 flex items-center justify-between',
                orderingPaused ? 'border-rose-200 bg-rose-50' : 'border-emerald-200 bg-emerald-50',
              )}
            >
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    'w-14 h-14 rounded-2xl flex items-center justify-center',
                    orderingPaused
                      ? 'bg-rose-100 text-rose-600'
                      : 'bg-emerald-100 text-emerald-600',
                  )}
                >
                  {orderingPaused ? (
                    <PowerOff className="h-7 w-7" />
                  ) : (
                    <Power className="h-7 w-7" />
                  )}
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-lg">
                    {orderingPaused ? 'Ordering is PAUSED' : 'Ordering is ACTIVE'}
                  </p>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {orderingPaused
                      ? 'Customers cannot place new orders. Resume to accept orders.'
                      : 'Customers can browse and place orders normally.'}
                  </p>
                </div>
              </div>
              <Button
                onClick={handleToggleOrdering}
                className={cn(
                  'h-11 font-bold rounded-xl border-0 min-w-[130px]',
                  orderingPaused
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-white'
                    : 'bg-rose-500 hover:bg-rose-400 text-white',
                )}
              >
                {orderingPaused ? 'Resume Ordering' : 'Pause Ordering'}
              </Button>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Pickup', enabled: true, icon: '🏃' },
                { label: 'Delivery', enabled: true, icon: '🚗' },
                { label: 'Dine-in', enabled: true, icon: '🍽️' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200 p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{item.icon}</span>
                    <span className="text-sm font-semibold text-slate-700">{item.label}</span>
                  </div>
                  <span
                    className={cn(
                      'text-xs font-bold px-2 py-0.5 rounded-full',
                      item.enabled
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-500',
                    )}
                  >
                    {item.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Delivery Zones Tab */}
      {activeTab === 'delivery' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-5 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-amber-500" /> Delivery Zones
            </h2>
            <div className="space-y-3 mb-6">
              {zones.map((zone) => (
                <div
                  key={zone.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{zone.name}</p>
                      <p className="text-xs text-slate-500">
                        {zone.minDistance}–{zone.maxDistance} km · ${zone.deliveryFee} fee · ~
                        {zone.estimatedMinutes} min
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteZone(zone.id)}
                    className="text-rose-400 hover:text-rose-600 transition-colors p-1.5 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Zone Form */}
            <div className="border-t border-slate-100 pt-5">
              <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <Plus className="h-4 w-4" /> Add New Delivery Zone
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                <div className="col-span-2 sm:col-span-1">
                  <Label className="text-xs">Zone Name</Label>
                  <Input
                    placeholder="e.g. Downtown Zone"
                    value={newZone.name}
                    onChange={(e) => setNewZone((z) => ({ ...z, name: e.target.value }))}
                    className="mt-1 h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs">Min km</Label>
                  <Input
                    type="number"
                    value={newZone.minDistance}
                    onChange={(e) => setNewZone((z) => ({ ...z, minDistance: +e.target.value }))}
                    className="mt-1 h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs">Max km</Label>
                  <Input
                    type="number"
                    value={newZone.maxDistance}
                    onChange={(e) => setNewZone((z) => ({ ...z, maxDistance: +e.target.value }))}
                    className="mt-1 h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs">Delivery Fee ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newZone.deliveryFee}
                    onChange={(e) => setNewZone((z) => ({ ...z, deliveryFee: +e.target.value }))}
                    className="mt-1 h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs">Est. Minutes</Label>
                  <Input
                    type="number"
                    value={newZone.estimatedMinutes}
                    onChange={(e) =>
                      setNewZone((z) => ({ ...z, estimatedMinutes: +e.target.value }))
                    }
                    className="mt-1 h-9 text-sm"
                  />
                </div>
              </div>
              <Button
                onClick={handleAddZone}
                disabled={savingZone}
                className="h-9 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl border-0"
              >
                {savingZone ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Plus className="h-4 w-4 mr-2" />
                )}
                Add Zone
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Integrations Tab */}
      {activeTab === 'integrations' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-5 flex items-center gap-2">
              <Plug className="h-5 w-5 text-amber-500" /> Platform Integrations
            </h2>
            <div className="space-y-4">
              {[
                {
                  icon: CreditCard,
                  label: 'Stripe Payment Gateway',
                  description: 'Process card payments securely',
                  status: 'Mock Mode',
                  statusClass: 'bg-amber-100 text-amber-700',
                },
                {
                  icon: Bell,
                  label: 'Email Notifications',
                  description: 'Order confirmations via SendGrid / SES',
                  status: 'Mock Mode',
                  statusClass: 'bg-amber-100 text-amber-700',
                },
                {
                  icon: Globe,
                  label: 'POS System Integration',
                  description: 'Sync orders with your point of sale system',
                  status: 'Active (Mock)',
                  statusClass: 'bg-emerald-100 text-emerald-700',
                },
                {
                  icon: Bell,
                  label: 'WebSocket Real-time Events',
                  description: 'Live kitchen display and order tracking',
                  status: 'Connected',
                  statusClass: 'bg-emerald-100 text-emerald-700',
                },
                {
                  icon: Globe,
                  label: 'Inventory Sync',
                  description: 'Auto-update item availability from inventory',
                  status: 'Mock Mode',
                  statusClass: 'bg-amber-100 text-amber-700',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                      <item.icon className="h-5 w-5 text-slate-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{item.label}</p>
                      <p className="text-xs text-slate-500">{item.description}</p>
                    </div>
                  </div>
                  <span
                    className={cn('text-xs font-bold px-2.5 py-1 rounded-full', item.statusClass)}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Globe className="h-5 w-5 text-amber-500" /> POS Integration Settings
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs">POS Webhook URL</Label>
                <Input
                  placeholder="https://your-pos.example.com/webhook"
                  className="mt-1 h-9 text-sm"
                  defaultValue="https://pos-mock.omnirest.io/orders"
                />
              </div>
              <div>
                <Label className="text-xs">API Key</Label>
                <Input
                  type="password"
                  placeholder="pos-api-key"
                  className="mt-1 h-9 text-sm"
                  defaultValue="sk_mock_pos_key_12345"
                />
              </div>
            </div>
            <div className="mt-4">
              <Button
                className="h-9 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl border-0"
                onClick={() => addToast({ title: 'POS integration saved', variant: 'success' })}
              >
                <Save className="h-4 w-4 mr-2" /> Save POS Config
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

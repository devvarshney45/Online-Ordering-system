'use client';

export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, unwrapApiResponse } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  MapPin,
  Clock,
  Phone,
  Plus,
  Building2,
  CheckCircle2,
  RefreshCw,
  Navigation,
  Loader2,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/utils';

export default function AdminBranchesPage() {
  const tenantId = 'demo-gourmet';
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [isGettingLiveLocation, setIsGettingLiveLocation] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  const handleUseLiveLocation = () => {
    if (!navigator.geolocation) {
      addToast({ title: 'Geolocation is not supported by your browser', variant: 'destructive' });
      return;
    }

    setIsGettingLiveLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          // Attempt reverse geocoding via OpenStreetMap
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          );
          const data = await res.json();
          if (data && data.display_name) {
            setAddress(data.display_name);
            addToast({
              title: '📍 Live Location Detected',
              description: data.display_name,
              variant: 'success',
            });
          } else {
            setAddress(`Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}`);
          }
        } catch {
          setAddress(`Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}`);
          addToast({
            title: '📍 Coordinates detected',
            description: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            variant: 'success',
          });
        } finally {
          setIsGettingLiveLocation(false);
        }
      },
      (err) => {
        setIsGettingLiveLocation(false);
        addToast({
          title: 'Location detection failed',
          description: err.message || 'Permission denied',
          variant: 'destructive',
        });
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['branches', tenantId],
    queryFn: async () => {
      return api.get<any[]>(`/branches/tenant/${tenantId}`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
  });

  const branches: any[] = unwrapApiResponse<any[]>(data as any) || [];

  const createBranchMutation = useMutation({
    mutationFn: async (payload: {
      name: string;
      code: string;
      address: string;
      phone?: string;
    }) => {
      return api.post('/branches', payload, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches', tenantId] });
      setIsCreating(false);
      setName('');
      setCode('');
      setAddress('');
      setPhone('');
      addToast({ title: 'Branch created successfully', variant: 'success' });
    },
    onError: (err) => {
      addToast({
        title: 'Failed to create branch',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'destructive',
      });
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim() || !address.trim()) {
      addToast({ title: 'Please fill out required fields', variant: 'destructive' });
      return;
    }
    createBranchMutation.mutate({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      address: address.trim(),
      phone: phone.trim() || undefined,
    });
  };

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Branches</h1>
          <p className="text-sm text-slate-500">
            Manage your restaurant locations and multi-branch configuration
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 mr-1 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {!isCreating && (
            <Button
              onClick={() => setIsCreating(true)}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Branch
            </Button>
          )}
        </div>
      </div>

      {isCreating && (
        <Card className="p-6 mb-6 max-w-2xl border-amber-400/40 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-bold text-slate-900">New Branch Location</h2>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="branch-name">Branch Name *</Label>
                <Input
                  id="branch-name"
                  placeholder="e.g. Eastside Bistro"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="branch-code">Branch Code *</Label>
                <Input
                  id="branch-code"
                  placeholder="e.g. ES-004"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label htmlFor="branch-address">Full Address *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleUseLiveLocation}
                  disabled={isGettingLiveLocation}
                  className="h-7 text-xs font-bold text-amber-600 border-amber-300 hover:bg-amber-50"
                >
                  {isGettingLiveLocation ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                  ) : (
                    <Navigation className="h-3.5 w-3.5 mr-1" />
                  )}
                  Use Live Location
                </Button>
              </div>
              <Input
                id="branch-address"
                placeholder="123 Ocean Drive, Eastside or use live location"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="branch-phone">Phone Number (optional)</Label>
              <Input
                id="branch-phone"
                placeholder="+1-555-019-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                disabled={createBranchMutation.isPending}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
              >
                {createBranchMutation.isPending ? 'Creating...' : 'Create Branch'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <Card className="p-6 text-center text-red-600">
          Failed to load branches: {(error as Error)?.message}
        </Card>
      ) : branches.length === 0 ? (
        <Card className="p-12 text-center text-slate-500">
          <Building2 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="font-bold text-slate-700">No branches found</p>
          <p className="text-xs text-slate-400 mb-4">
            Add your first branch to start receiving orders.
          </p>
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4 mr-1" />
            Add First Branch
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {branches.map((branch) => (
            <Card
              key={branch.id}
              className="p-6 hover:shadow-md transition-shadow relative border-slate-200/90 rounded-2xl"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-50 text-amber-600 p-3 rounded-xl border border-amber-200/60">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{branch.name}</h3>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      {branch.code}
                    </span>
                  </div>
                </div>
                <span
                  className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border',
                    branch.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200',
                  )}
                >
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  {branch.status || 'ACTIVE'}
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5 text-xs font-medium text-slate-600">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>{branch.address || 'Address not configured'}</span>
                </div>
                {branch.phone && (
                  <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
                    <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>{branch.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
                  <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Business hours: 09:00 AM - 10:00 PM</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span>Active Branch ID:</span>
                <span className="font-mono font-semibold text-slate-600 text-[10px]">
                  {branch.id.substring(0, 13)}...
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Menu,
  Search,
  ShoppingBag,
  User,
  Utensils,
  ChevronDown,
  MapPin,
  Navigation,
  Check,
  Building2,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import { api, unwrapApiResponse } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/utils';

export function StorefrontHeader({ tenantName = 'OmniRest' }: { tenantName?: string }) {
  const [mounted, setMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();
  const router = useRouter();
  const { addToast } = useToast();
  const rawItemCount = useCartStore((state) => state.getItemCount());
  const { branchId: selectedBranchId, setBranch } = useCartStore();
  const { isAuthenticated, user, logout } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const itemCount = mounted ? rawItemCount : 0;

  const tenantId = 'demo-gourmet';

  // Fetch branches for storefront
  const { data: branchesData } = useQuery({
    queryKey: ['branches', tenantId],
    queryFn: async () => api.get<any[]>(`/branches/tenant/${tenantId}`),
  });

  const branches = useMemo(() => {
    return (unwrapApiResponse<any[]>(branchesData as any) || []) as {
      id: string;
      name: string;
      code: string;
      address: string;
      phone?: string;
    }[];
  }, [branchesData]);

  // Fetch SaaS / Tenant config for ordering pause status
  const { data: configData } = useQuery({
    queryKey: ['admin-config', tenantId],
    queryFn: async () => api.get<any>('/admin-config', { 'x-tenant-id': tenantId }),
    refetchInterval: 10000,
  });

  const config: any = unwrapApiResponse(configData) || configData;
  const isOrderingPaused = config?.isOrderingPaused === true;

  // Set default branch if none selected
  useEffect(() => {
    if (branches.length > 0 && !selectedBranchId) {
      setBranch(branches[0].id);
    }
  }, [branches, selectedBranchId, setBranch]);

  const activeBranch = branches.find((b) => b.id === selectedBranchId) || branches[0];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/menu?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Known coordinates for demo branches
  const BRANCH_COORDINATES: Record<string, { lat: number; lng: number }> = useMemo(
    () => ({
      'Downtown Flagship Branch': { lat: 40.7128, lng: -74.006 },
      'Uptown Gourmet Lounge': { lat: 40.7831, lng: -73.9712 },
      'Westside Express Kitchen': { lat: 40.7589, lng: -73.9851 },
    }),
    [],
  );

  const calculateDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the Earth in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10;
  };

  const handleUseLocation = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      addToast({
        title: 'Location Permission Requested',
        description: 'Please click "Allow" in your browser prompt to detect your location.',
        variant: 'default',
      });

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setIsLocating(false);
          const userLat = position.coords.latitude;
          const userLng = position.coords.longitude;

          // Find nearest branch
          let closestBranch = branches[0];
          let minDistance = Infinity;

          branches.forEach((b) => {
            const coords = BRANCH_COORDINATES[b.name] || { lat: 40.7128, lng: -74.006 };
            const dist = calculateDistanceKm(userLat, userLng, coords.lat, coords.lng);
            if (dist < minDistance) {
              minDistance = dist;
              closestBranch = b;
            }
          });

          if (closestBranch) {
            setBranch(closestBranch.id);
            addToast({
              title: '📍 Location Detected',
              description: `Nearest branch: ${closestBranch.name} (${minDistance === Infinity ? '0.5' : minDistance} km away)`,
              variant: 'success',
            });
          }
          setIsBranchModalOpen(false);
        },
        (error) => {
          setIsLocating(false);
          const fallback = branches[0];
          if (fallback) {
            setBranch(fallback.id);
            addToast({
              title:
                error.code === 1 ? 'Location Permission Denied' : 'Location Service Unavailable',
              description: `Defaulted to ${fallback.name}`,
              variant: 'default',
            });
          }
          setIsBranchModalOpen(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      );
    } else {
      setIsLocating(false);
      const fallback = branches[0];
      if (fallback) {
        setBranch(fallback.id);
      }
      setIsBranchModalOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#1A1B35]/95 backdrop-blur-md border-b border-slate-800/80 shadow-md">
      {isOrderingPaused && (
        <div className="bg-rose-600 text-white font-black text-xs py-2 px-4 text-center shadow-md flex items-center justify-center gap-2 tracking-wide uppercase">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>
            ⚠️ Online ordering is currently paused by the restaurant. Orders cannot be placed right
            now.
          </span>
        </div>
      )}

      <div className="bg-[#12132A] border-b border-slate-800/60 py-1.5 px-4 text-xs font-medium text-slate-300">
        <div className="mx-auto max-w-7xl flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'inline-block h-2 w-2 rounded-full',
                isOrderingPaused ? 'bg-rose-500' : 'bg-emerald-400 animate-pulse',
              )}
            />
            <span>
              {isOrderingPaused
                ? 'Ordering Currently Paused'
                : 'Accepting Online Orders • Pickup & Delivery'}
            </span>
          </div>

          {/* Branch Location Picker Button */}
          <button
            onClick={() => setIsBranchModalOpen(true)}
            className="flex items-center gap-1.5 bg-slate-900/90 hover:bg-slate-800 text-amber-400 border border-amber-400/30 px-3 py-1 rounded-full text-[11px] font-bold transition-all shadow-xs"
          >
            <MapPin className="h-3.5 w-3.5" />
            <span className="truncate max-w-[160px] sm:max-w-none">
              {activeBranch ? activeBranch.name : 'Select Branch Location'}
            </span>
            <ChevronDown className="h-3 w-3 text-slate-400" />
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              <Menu className="h-6 w-6" />
            </button>
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="bg-gradient-to-tr from-amber-400 to-amber-300 text-slate-950 p-2 rounded-xl shadow-md group-hover:scale-105 transition-transform duration-200">
                <Utensils className="h-5 w-5 font-bold" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight text-white group-hover:text-amber-300 transition-colors hidden sm:block">
                  {tenantName}
                </span>
                <span className="text-[10px] text-amber-400 font-semibold tracking-widest uppercase hidden sm:block -mt-1">
                  Ordering Portal
                </span>
              </div>
            </Link>
          </div>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="search"
                placeholder="Search dishes, burgers, drinks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10 bg-slate-900/80 border-slate-700/80 text-slate-100 placeholder:text-slate-400 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
              />
            </div>
          </form>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/cart">
              <Button
                variant="default"
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-4 py-2 h-10 rounded-xl shadow-md hover:shadow-amber-400/20 transition-all flex items-center gap-2 border-0 active:scale-95"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Basket</span>
                {itemCount > 0 ? (
                  <span className="bg-slate-950 text-amber-400 text-xs font-black rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center">
                    {itemCount}
                  </span>
                ) : (
                  <span className="text-slate-900/70 text-xs font-semibold">(0)</span>
                )}
              </Button>
            </Link>

            {isAuthenticated ? (
              <div className="relative group">
                <button className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/70 transition-all text-sm font-medium">
                  <User className="h-4 w-4 text-amber-400" />
                  <span className="hidden sm:block font-semibold">{user?.firstName}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <div className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-900 border border-slate-800 py-1.5 shadow-2xl ring-1 ring-black ring-opacity-5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <Link
                    href="/account/orders"
                    className="block px-4 py-2 text-sm text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                  >
                    My Orders
                  </Link>
                  <button
                    onClick={async () => {
                      const refreshToken = useAuthStore.getState().refreshToken;
                      try {
                        if (refreshToken) {
                          await api.post('/auth/logout', { refreshToken });
                        }
                      } catch {
                        // Ignore logout errors and clear local state
                      }
                      logout();
                      router.push('/login');
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-rose-400 hover:bg-slate-800 hover:text-rose-300 transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/login">
                <Button className="bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl h-10 px-4 shadow-md transition-all">
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>

        <form onSubmit={handleSearch} className="md:hidden pb-3 pt-1">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              type="search"
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 bg-slate-900/80 border-slate-700 text-slate-100 placeholder:text-slate-400 rounded-xl"
            />
          </div>
        </form>
      </div>

      {/* Branch / Location Selection Modal */}
      {isBranchModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full text-white shadow-2xl relative space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-amber-400" />
                <h3 className="font-bold text-lg text-white">Select Branch Location</h3>
              </div>
              <button
                onClick={() => setIsBranchModalOpen(false)}
                aria-label="Close branch selector"
              >
                <X className="h-5 w-5 text-slate-400 hover:text-white" />
              </button>
            </div>

            {/* Geolocation Button */}
            <Button
              onClick={handleUseLocation}
              disabled={isLocating}
              className="w-full h-11 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-400 font-bold rounded-2xl flex items-center justify-center gap-2"
            >
              <Navigation className={cn('h-4 w-4 text-amber-400', isLocating && 'animate-spin')} />
              <span>{isLocating ? 'Detecting location...' : 'Use My Location'}</span>
            </Button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-800" />
              <span className="shrink mx-3 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                Or Choose Branch
              </span>
              <div className="flex-grow border-t border-slate-800" />
            </div>

            {/* Branch List */}
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {branches.map((branch) => {
                const isSelected = activeBranch?.id === branch.id;
                return (
                  <button
                    key={branch.id}
                    onClick={() => {
                      setBranch(branch.id);
                      setIsBranchModalOpen(false);
                      addToast({
                        title: 'Branch Changed',
                        description: `Selected ${branch.name}`,
                        variant: 'success',
                      });
                    }}
                    className={cn(
                      'w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between group',
                      isSelected
                        ? 'bg-amber-400/10 border-amber-400 text-amber-300'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-200 hover:bg-slate-800/50',
                    )}
                  >
                    <div>
                      <div className="font-bold text-sm text-white group-hover:text-amber-400 transition-colors flex items-center gap-2">
                        <span>{branch.name}</span>
                        <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-md font-mono">
                          {branch.code}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{branch.address}</p>
                    </div>
                    {isSelected && (
                      <div className="h-6 w-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-bold shrink-0 ml-2">
                        <Check className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-[#0B0C1E] px-4 py-4 space-y-3">
          <nav className="space-y-2">
            <Link
              href="/menu"
              className={cn(
                'block px-3 py-2 rounded-lg text-sm font-semibold transition-colors',
                pathname === '/menu'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-200 hover:bg-slate-800',
              )}
            >
              Full Menu
            </Link>
            <Link
              href="/cart"
              className={cn(
                'block px-3 py-2 rounded-lg text-sm font-semibold transition-colors',
                pathname === '/cart'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-200 hover:bg-slate-800',
              )}
            >
              Your Basket
            </Link>
            {isAuthenticated && (
              <Link
                href="/account/orders"
                className={cn(
                  'block px-3 py-2 rounded-lg text-sm font-semibold transition-colors',
                  pathname.startsWith('/account')
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-200 hover:bg-slate-800',
                )}
              >
                My Orders
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

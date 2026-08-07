'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, Search, ShoppingBag, User, Utensils, ChevronDown, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';

export function StorefrontHeader({ tenantName = 'OmniRest' }: { tenantName?: string }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();
  const router = useRouter();
  const itemCount = useCartStore((state) => state.getItemCount());
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/menu?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0B0C1E]/95 backdrop-blur-md border-b border-slate-800/80 text-white shadow-lg">
      {/* Top micro announcement bar */}
      <div className="bg-[#12132A] border-b border-slate-800/60 py-1 px-4 text-xs font-medium text-slate-300">
        <div className="mx-auto max-w-7xl flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Accepting Online Orders • Fast Pickup & Delivery</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-slate-400 text-[11px]">
            <span>📞 Direct Support Available</span>
            <span>•</span>
            <span>⭐ Rated 4.9/5 by Customers</span>
          </div>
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
                    onClick={logout}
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

      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-[#0B0C1E] px-4 py-4 space-y-3">
          <nav className="space-y-2">
            <Link
              href="/menu"
              className={cn(
                'block px-3 py-2 rounded-lg text-sm font-semibold transition-colors',
                pathname === '/menu' ? 'bg-amber-400 text-slate-950' : 'text-slate-200 hover:bg-slate-800',
              )}
            >
              Full Menu
            </Link>
            <Link
              href="/cart"
              className={cn(
                'block px-3 py-2 rounded-lg text-sm font-semibold transition-colors',
                pathname === '/cart' ? 'bg-amber-400 text-slate-950' : 'text-slate-200 hover:bg-slate-800',
              )}
            >
              Your Basket
            </Link>
            {isAuthenticated && (
              <Link
                href="/account/orders"
                className={cn(
                  'block px-3 py-2 rounded-lg text-sm font-semibold transition-colors',
                  pathname.startsWith('/account') ? 'bg-amber-400 text-slate-950' : 'text-slate-200 hover:bg-slate-800',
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


'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ClipboardList,
  Utensils,
  MapPin,
  QrCode,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ShieldAlert,
  KeyRound,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const adminNavItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { href: '/admin/pos', label: 'POS Terminal', icon: Utensils },
  { href: '/admin/kitchen', label: 'Kitchen (KDS)', icon: Utensils },
  { href: '/admin/menu', label: 'Menu Categories', icon: Utensils },
  { href: '/admin/branches', label: 'Branches', icon: MapPin },
  { href: '/admin/tables', label: 'Tables & Floor Plan', icon: LayoutDashboard },
  { href: '/admin/inventory', label: 'Stock & Inventory', icon: ClipboardList },
  { href: '/admin/shifts', label: 'Employee Shifts', icon: Settings },
  { href: '/admin/qr-codes', label: 'QR Codes', icon: QrCode },
  { href: '/admin/subscriptions', label: 'SaaS Subscription', icon: ShieldAlert },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSwitchingAdmin, setIsSwitchingAdmin] = useState(false);
  const { user, isAuthenticated, logout, login } = useAuthStore();
  const { addToast } = useToast();

  const isLoginPage = pathname === '/admin/login';
  const isCustomer = isAuthenticated && user?.role === 'CUSTOMER';

  useEffect(() => {
    if (!isLoginPage && !isAuthenticated) {
      router.push('/admin/login');
      return;
    }

    if (!isLoginPage && isAuthenticated && user?.role === 'CUSTOMER') {
      router.push('/admin/login');
    }
  }, [isAuthenticated, isLoginPage, router, user?.role]);

  const handleAdminQuickSwitch = async () => {
    setIsSwitchingAdmin(true);
    try {
      const response = await api.post<{ user: any; accessToken: string; refreshToken: string }>(
        '/auth/login',
        {
          tenantId: 'demo-gourmet',
          email: 'admin@demogourmet.com',
          password: 'Password123!',
        },
      );

      if (response?.user && response.accessToken) {
        login(response.user, response.accessToken, response.refreshToken);
        addToast({
          title: 'Switched to Admin Account',
          description: 'Logged in as admin@demogourmet.com (TENANT_ADMIN)',
          variant: 'success',
        });
      }
    } catch (err) {
      addToast({
        title: 'Admin login failed',
        description: (err as Error).message,
        variant: 'destructive',
      });
    } finally {
      setIsSwitchingAdmin(false);
    }
  };

  if (!isAuthenticated && !isLoginPage) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center">
        <p className="text-sm">Redirecting to sign in...</p>
      </div>
    );
  }

  if (isAuthenticated && user?.role === 'CUSTOMER' && !isLoginPage) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center">
        <p className="text-sm">Redirecting to merchant login...</p>
      </div>
    );
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    const refreshToken = useAuthStore.getState().refreshToken;
    try {
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken });
      }
    } catch {
      // Ensure local sign-out even if remote revoke fails
    }
    logout();
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-50/70 flex flex-col lg:flex-row text-slate-900">
      {/* Customer Role Alert Banner */}
      {isCustomer && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 shadow-md fixed top-0 left-0 right-0 z-50">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold">
            <ShieldAlert className="h-5 w-5 shrink-0 text-slate-950" />
            <span>
              Signed in as Customer ({user?.email}). Merchant operations require Admin role.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={handleAdminQuickSwitch}
              disabled={isSwitchingAdmin}
              className="bg-slate-950 hover:bg-slate-900 text-amber-400 font-bold text-xs h-8 px-3 rounded-lg border-0 shadow-sm"
            >
              <KeyRound className="h-3.5 w-3.5 mr-1" />
              {isSwitchingAdmin ? 'Switching...' : 'Switch to Admin Account'}
            </Button>
          </div>
        </div>
      )}

      {/* Mobile Top Navbar */}
      <div
        className={cn(
          'lg:hidden bg-[#0B0C1E] text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800 shadow-md',
          isCustomer && 'mt-12 sm:mt-10',
        )}
      >
        <div className="flex items-center gap-2.5">
          <div className="bg-amber-400 text-slate-950 p-1.5 rounded-xl font-bold">
            <Utensils className="h-4 w-4" />
          </div>
          <span className="font-black text-base tracking-tight">OmniRest Portal</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
          className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 transition-colors"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div className={cn('flex flex-1', isCustomer && 'pt-12 sm:pt-10')}>
        {/* Left Desktop Sidebar */}
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 w-64 bg-[#0B0C1E] text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:block flex flex-col border-r border-slate-800/80 shadow-2xl',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full',
            isCustomer && 'pt-10',
          )}
        >
          <div className="p-5 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-amber-400 to-amber-300 text-slate-950 p-2 rounded-xl shadow-md">
                <Utensils className="h-5 w-5 font-bold" />
              </div>
              <div>
                <span className="font-black text-lg tracking-tight block text-white">OmniRest</span>
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider -mt-1 block">
                  Merchant Console
                </span>
              </div>
            </div>
          </div>

          <nav className="p-3.5 space-y-1.5 flex-1">
            <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
              Management
            </div>
            {adminNavItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-200 group',
                    isActive
                      ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/20 scale-[1.01]'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon
                      className={cn(
                        'h-4 w-4',
                        isActive ? 'text-slate-950' : 'text-slate-400 group-hover:text-amber-400',
                      )}
                    />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="h-4 w-4 text-slate-950" />}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-800/80 bg-[#0E0F26]">
            <div className="flex items-center gap-3 mb-3 bg-slate-900/90 p-2.5 rounded-2xl border border-slate-800">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-black flex items-center justify-center text-sm shadow-sm shrink-0">
                {user?.firstName?.[0] || 'A'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {user?.email} ({user?.role})
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 text-xs font-bold text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 w-full py-2.5 rounded-xl border border-rose-900/30 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main className="flex-1 min-h-screen overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}

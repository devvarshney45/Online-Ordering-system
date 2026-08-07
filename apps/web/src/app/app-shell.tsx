'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import StorefrontLayout from '@/components/storefront/storefront-layout';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');
  const isAuthRoute = pathname === '/login' || pathname === '/register';

  if (isAdminRoute || isAuthRoute) {
    return <>{children}</>;
  }

  return <StorefrontLayout>{children}</StorefrontLayout>;
}

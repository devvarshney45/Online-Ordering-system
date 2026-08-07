import React from 'react';
import { StorefrontHeader } from '@/components/storefront/storefront-header';
import { StorefrontFooter } from '@/components/storefront/storefront-footer';
import { RealtimeOrderNotifier } from '@/components/storefront/realtime-order-notifier';

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <RealtimeOrderNotifier />
      <StorefrontHeader />
      <main className="flex-1">{children}</main>
      <StorefrontFooter />
    </div>
  );
}

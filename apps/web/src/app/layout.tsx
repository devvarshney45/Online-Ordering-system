import React from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { ToastProvider } from '@/components/ui/toast';
import { AppShell } from './app-shell';

export const metadata: Metadata = {
  title: 'OmniRest - Restaurant Management SaaS Platform',
  description: 'Enterprise Online Ordering and Multi-Tenant Restaurant Platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900">
        <Providers>
          <ToastProvider>
            <AppShell>{children}</AppShell>
          </ToastProvider>
        </Providers>
      </body>
    </html>
  );
}

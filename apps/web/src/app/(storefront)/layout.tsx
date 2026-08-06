import React from 'react';
import StorefrontLayout from '@/components/storefront/storefront-layout';

export default function StorefrontRouteLayout({ children }: { children: React.ReactNode }) {
  return <StorefrontLayout>{children}</StorefrontLayout>;
}

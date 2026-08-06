import { Suspense } from 'react';
import MenuPageClient from './menu-page-client';

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>
      }
    >
      <MenuPageClient />
    </Suspense>
  );
}

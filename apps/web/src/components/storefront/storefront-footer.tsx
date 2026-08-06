'use client';

import React from 'react';
import Link from 'next/link';
import { Utensils } from 'lucide-react';

export function StorefrontFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-brand-600 text-white p-1.5 rounded-lg">
              <Utensils className="h-4 w-4" />
            </div>
            <span className="font-bold text-slate-900">OmniRest</span>
          </div>
          <p className="text-sm text-slate-500">
            OmniRest SaaS Platform. Enterprise Online Ordering System.
          </p>
          <div className="flex gap-6 text-sm text-slate-600">
            <Link href="/admin" className="hover:text-brand-600">
              Merchant Portal
            </Link>
            <span className="text-slate-400">|</span>
            <span className="text-slate-400">v0.1.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

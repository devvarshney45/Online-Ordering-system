'use client';

import React from 'react';
import Link from 'next/link';
import { Utensils, ShieldCheck, Clock, Award } from 'lucide-react';

export function StorefrontFooter() {
  return (
    <footer className="border-t border-slate-800 bg-[#0B0C1E] text-slate-400 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800/80">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="bg-amber-400 text-slate-950 p-1.5 rounded-xl font-bold">
                <Utensils className="h-5 w-5" />
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">OmniRest</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Empowering seamless online ordering and modern EPOS system integrations. Fresh meals,
              instant table ordering, and real-time operations.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Features & Assurance
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-amber-400" /> Fast Preparation
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Contactless QR Ordering
              </li>
              <li className="flex items-center gap-2">
                <Award className="h-3.5 w-3.5 text-violet-400" /> Premium Ingredients
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Merchant Access
            </h4>
            <div className="flex flex-col space-y-2 text-sm">
              <Link
                href="/admin"
                className="text-amber-400 hover:text-amber-300 font-semibold transition-colors flex items-center gap-1.5"
              >
                Merchant Portal &rarr;
              </Link>
              <span className="text-xs text-slate-500">Platform Version v0.1.0</span>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} OmniRest SaaS Platform. All rights reserved.</p>
          <p className="text-slate-500">Designed for speed, accuracy, and customer satisfaction.</p>
        </div>
      </div>
    </footer>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MenuCategory } from '@/lib/api';
import { cn } from '@/lib/utils';

export function CategoryNav({ categories }: { categories: MenuCategory[] }) {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('category') || '';

  return (
    <nav
      className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none"
      aria-label="Menu categories"
    >
      <Link
        href="/menu"
        className={cn(
          'shrink-0 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm flex items-center justify-center whitespace-nowrap',
          !activeCategory
            ? 'bg-amber-400 text-slate-950 shadow-amber-400/20 scale-[1.02]'
            : 'bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/90',
        )}
      >
        All Items
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/menu?category=${category.id}`}
          className={cn(
            'shrink-0 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm flex items-center justify-center whitespace-nowrap',
            activeCategory === category.id
              ? 'bg-amber-400 text-slate-950 shadow-amber-400/20 scale-[1.02]'
              : 'bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/90',
          )}
        >
          {category.name}
        </Link>
      ))}
    </nav>
  );
}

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
    <nav className="space-y-1" aria-label="Menu categories">
      <Link
        href="/menu"
        className={cn(
          'block rounded-md px-3 py-2 text-sm font-medium transition-colors',
          !activeCategory
            ? 'bg-brand-50 text-brand-700'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
        )}
      >
        All Items
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/menu?category=${category.id}`}
          className={cn(
            'block rounded-md px-3 py-2 text-sm font-medium transition-colors',
            activeCategory === category.id
              ? 'bg-brand-50 text-brand-700'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
          )}
        >
          {category.name}
        </Link>
      ))}
    </nav>
  );
}

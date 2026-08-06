'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MenuItem } from '@/lib/api';
import { useCartStore } from '@/store/useCartStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Plus, Check } from 'lucide-react';

export function MenuItemCard({ item }: { item: MenuItem }) {
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = () => {
    if (!item.isAvailable) return;
    addItem({
      id: item.id,
      menuItemId: item.id,
      menuItemName: item.name,
      menuItemImageUrl: item.imageUrl || undefined,
      unitPrice: Number(item.price),
      selectedOptions: [],
      notes: '',
      lineTotal: Number(item.price),
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div
      className={cn(
        'group rounded-xl border border-slate-200 bg-white overflow-hidden transition-all hover:shadow-lg hover:border-slate-300 flex flex-col',
        !item.isAvailable && 'opacity-60',
      )}
    >
      {item.imageUrl && (
        <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 relative">
          <Image src={item.imageUrl} alt={item.name} fill className="object-cover transition-transform group-hover:scale-105" />
        </div>
      )}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-slate-900 line-clamp-2 text-base leading-snug">{item.name}</h3>
          {item.isVegetarian && (
            <span className="shrink-0 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              Veg
            </span>
          )}
        </div>
        {item.description && (
          <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1 leading-relaxed">{item.description}</p>
        )}
        <div className="flex items-center justify-between mt-auto gap-3">
          <span className="text-xl font-bold text-slate-900">${Number(item.price).toFixed(2)}</span>
          <div className="flex gap-2">
            <Link href={`/menu/${item.id}`}>
              <Button variant="outline" size="sm" className="border-slate-300">
                View
              </Button>
            </Link>
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={!item.isAvailable}
              className="min-w-[80px]"
            >
              {added ? (
                <>
                  <Check className="h-4 w-4 mr-1" /> Added
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-1" /> Add
                </>
              )}
            </Button>
          </div>
        </div>
        {item.prepTimeMinutes && (
          <p className="text-xs text-slate-400 mt-3 flex items-center gap-1">
            <span className="inline-block h-1 w-1 rounded-full bg-slate-400" />
            {item.prepTimeMinutes} min prep
          </p>
        )}
      </div>
    </div>
  );
}

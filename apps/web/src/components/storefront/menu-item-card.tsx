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
        'rounded-lg border border-slate-200 bg-white overflow-hidden transition-shadow hover:shadow-md flex flex-col',
        !item.isAvailable && 'opacity-60',
      )}
    >
      {item.imageUrl && (
        <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 relative">
          <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
        </div>
      )}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-slate-900 line-clamp-2">{item.name}</h3>
          {item.isVegetarian && (
            <span className="shrink-0 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              Veg
            </span>
          )}
        </div>
        {item.description && (
          <p className="text-sm text-slate-500 line-clamp-2 mb-3 flex-1">{item.description}</p>
        )}
        <div className="flex items-center justify-between mt-auto">
          <span className="text-lg font-bold text-brand-600">${Number(item.price).toFixed(2)}</span>
          <div className="flex gap-2">
            <Link href={`/menu/${item.id}`}>
              <Button variant="outline" size="sm">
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
          <p className="text-xs text-slate-400 mt-2">{item.prepTimeMinutes} min prep</p>
        )}
      </div>
    </div>
  );
}

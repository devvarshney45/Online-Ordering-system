'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MenuItem } from '@/lib/api';
import { useCartStore } from '@/store/useCartStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Plus, Check, UtensilsCrossed, Clock, Leaf } from 'lucide-react';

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
        'group rounded-2xl border border-slate-200/90 bg-white overflow-hidden transition-all duration-300 hover:shadow-xl hover:border-amber-300 hover:-translate-y-1 flex flex-col',
        !item.isAvailable && 'opacity-60',
      )}
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 relative">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-100 via-slate-50 to-amber-50/30 flex items-center justify-center text-slate-300">
            <UtensilsCrossed className="h-10 w-10 text-slate-300 group-hover:scale-110 group-hover:text-amber-400 transition-all duration-300" />
          </div>
        )}
        {item.isVegetarian && (
          <div className="absolute top-3 left-3 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md flex items-center gap-1">
            <Leaf className="h-3 w-3" /> Veg
          </div>
        )}
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-slate-900 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
              Sold Out
            </span>
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-bold text-slate-900 group-hover:text-amber-600 transition-colors text-base leading-snug line-clamp-1">
            {item.name}
          </h3>
        </div>

        <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1 leading-relaxed min-h-[32px]">
          {item.description || 'Prepared fresh with premium ingredients by our chefs.'}
        </p>

        {item.prepTimeMinutes && (
          <div className="mb-3 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100 w-max">
            <Clock className="h-3 w-3 text-slate-400" />
            <span>{item.prepTimeMinutes} min prep</span>
          </div>
        )}

        <div className="flex items-center justify-between mt-auto gap-2 pt-2 border-t border-slate-100">
          <div>
            <span className="text-xs text-slate-400 block -mb-1 font-medium">Price</span>
            <span className="text-lg font-black text-slate-900">
              ${Number(item.price).toFixed(2)}
            </span>
          </div>
          <div className="flex gap-2">
            <Link href={`/menu/${item.id}`}>
              <Button
                variant="outline"
                size="sm"
                className="border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold px-3 h-9"
              >
                View
              </Button>
            </Link>
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={!item.isAvailable}
              className={cn(
                'min-w-[85px] rounded-xl text-xs font-bold h-9 shadow-sm transition-all active:scale-95 border-0',
                added
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-400/20',
              )}
            >
              {added ? (
                <>
                  <Check className="h-3.5 w-3.5 mr-1" /> Added
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

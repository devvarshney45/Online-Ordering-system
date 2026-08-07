'use client';

import React, { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getMenuItemQueryOptions } from '@/lib/query-keys';
import { unwrapApiResponse } from '@/lib/api';
import { useCartStore } from '@/store/useCartStore';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { Plus, Minus, Check, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export default function MenuItemPage() {
  const params = useParams();
  const itemId = params.itemId as string;
  const tenantId = 'demo-gourmet';
  const { data, isLoading, error } = useQuery(getMenuItemQueryOptions(tenantId, itemId));
  const item: any = unwrapApiResponse<any>(data as any);
  const addItem = useCartStore((state) => state.addItem);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, { optionId: string; optionName: string; additionalPrice: number }>
  >({});
  const [notes, setNotes] = useState('');
  const [added, setAdded] = useState(false);
  const { addToast } = useToast();

  const optionGroups = item?.optionGroups || [];

  const basePrice = item ? Number(item.price) : 0;
  const optionsTotal = useMemo(() => {
    return Object.values(selectedOptions).reduce((sum, opt) => sum + opt.additionalPrice, 0);
  }, [selectedOptions]);

  const lineTotal = useMemo(() => {
    return (basePrice + optionsTotal) * quantity;
  }, [basePrice, optionsTotal, quantity]);

  const handleAddToCart = () => {
    if (!item) return;

    const selectedOptionsArray = Object.entries(selectedOptions).map(([groupId, option]) => ({
      optionGroupId: groupId,
      optionId: option.optionId,
      optionName: option.optionName,
      additionalPrice: option.additionalPrice,
    }));

    addItem({
      id: item.id,
      menuItemId: item.id,
      menuItemName: item.name,
      menuItemImageUrl: item.imageUrl || undefined,
      unitPrice: basePrice + optionsTotal,
      selectedOptions: selectedOptionsArray,
      notes: notes || undefined,
      lineTotal,
    });

    setAdded(true);
    addToast({
      title: 'Added to cart',
      description: `${quantity}x ${item.name}`,
      variant: 'success',
    });
    setTimeout(() => setAdded(false), 1500);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <Skeleton className="aspect-square w-full rounded-xl" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 text-lg">Menu item not found</p>
          <Link href="/menu">
            <Button className="mt-4">Back to Menu</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/menu"
          className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Menu
        </Link>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 relative shadow-sm">
            {item.imageUrl ? (
              <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-slate-400 text-sm">
                No image available
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex items-start justify-between gap-4 mb-1">
              <h1 className="text-3xl font-bold text-slate-900 leading-tight">{item.name}</h1>
              {item.isVegetarian && (
                <span className="shrink-0 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                  Vegetarian
                </span>
              )}
            </div>
            {item.sku && <p className="text-xs text-slate-500 mb-2 font-mono">SKU: {item.sku}</p>}
            {item.description && <p className="text-slate-600 mb-5 leading-relaxed">{item.description}</p>}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-4xl font-bold text-brand-600">${basePrice.toFixed(2)}</span>
              {item.prepTimeMinutes && (
                <span className="text-sm text-slate-500">{item.prepTimeMinutes} min prep</span>
              )}
            </div>

            <div className="space-y-6 flex-1">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-slate-700">Quantity</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="h-9 w-9 flex items-center justify-center rounded-md border border-slate-300 hover:bg-slate-50 transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center font-semibold text-slate-900">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="h-9 w-9 flex items-center justify-center rounded-md border border-slate-300 hover:bg-slate-50 transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {optionGroups.map((group: any) => (
                <div key={group.id} className="border-t border-slate-200 pt-5">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-slate-900">{group.name}</h3>
                    <span className="text-xs text-slate-500">
                      {group.isRequired ? 'Required' : 'Optional'}
                      {group.minSelect > 0 && ` • Min ${group.minSelect}`}
                      {group.maxSelect > 1 && ` • Max ${group.maxSelect}`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">Choose one option per group</p>
                  <div className="space-y-2">
                    {group.options.map((option: any) => {
                      const isSelected = selectedOptions[group.id]?.optionId === option.id;
                      return (
                        <label
                          key={option.id}
                          className={cn(
                            'flex items-center justify-between p-3.5 rounded-lg border cursor-pointer transition-all',
                            isSelected
                              ? 'border-brand-600 bg-brand-50 shadow-sm'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50',
                            !option.isAvailable && 'opacity-50 cursor-not-allowed bg-slate-50',
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name={`group-${group.id}`}
                              checked={isSelected}
                              onChange={() => {
                                if (!option.isAvailable) return;
                                setSelectedOptions((prev) => ({
                                  ...prev,
                                  [group.id]: {
                                    optionId: option.id,
                                    optionName: option.name,
                                    additionalPrice: Number(option.additionalPrice),
                                  },
                                }));
                              }}
                              disabled={!option.isAvailable}
                              className="h-4 w-4 text-brand-600 focus:ring-brand-600"
                            />
                            <span className={cn('text-sm font-medium', !option.isAvailable && 'line-through text-slate-400')}>
                              {option.name}
                            </span>
                          </div>
                          {option.additionalPrice > 0 && (
                            <span className="text-sm text-slate-600">+${Number(option.additionalPrice).toFixed(2)}</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Special Instructions</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special requests..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent resize-none"
                  rows={2}
                />
              </div>

              <div className="border-t border-slate-200 pt-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-lg font-semibold text-slate-900">Total</span>
                  <span className="text-3xl font-bold text-brand-600">${lineTotal.toFixed(2)}</span>
                </div>
                <Button
                  onClick={handleAddToCart}
                  disabled={!item.isAvailable}
                  className="w-full"
                  size="lg"
                >
                  {added ? (
                    <>
                      <Check className="h-5 w-5 mr-2" /> Added to Cart
                    </>
                  ) : (
                    `Add to Cart — $${lineTotal.toFixed(2)}`
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

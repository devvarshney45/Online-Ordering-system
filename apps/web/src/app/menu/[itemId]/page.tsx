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
import { Plus, Minus, Check, ArrowLeft, UtensilsCrossed, Clock, Leaf } from 'lucide-react';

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
      <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Skeleton className="h-9 w-36 mb-6 rounded-xl" />
          <div className="bg-white rounded-3xl border border-slate-200 p-8 grid md:grid-cols-2 gap-8 shadow-sm">
            <Skeleton className="aspect-square w-full rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4 rounded-xl" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-12 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center p-4">
        <div className="text-center bg-white border border-slate-200 rounded-3xl p-10 shadow-xl max-w-md w-full">
          <UtensilsCrossed className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-900 text-xl font-extrabold">Menu item not found</p>
          <p className="text-slate-400 text-xs mt-1 mb-6">
            The requested item could not be retrieved.
          </p>
          <Link href="/menu">
            <Button className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl px-6 h-11">
              Back to Menu
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8 pb-16">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/menu"
          className="inline-flex items-center text-xs font-bold text-slate-700 bg-white border border-slate-200/90 hover:bg-slate-950 hover:text-white px-4 py-2.5 rounded-xl mb-6 transition-all shadow-sm group"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5 group-hover:-translate-x-0.5 transition-transform" />
          Back to Full Menu
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden p-6 sm:p-8 lg:p-10 grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Left Column: Image / Graphic */}
          <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 relative shadow-md border border-slate-200/80">
            {item.imageUrl ? (
              <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-slate-100 via-slate-50 to-amber-50/40 flex flex-col items-center justify-center text-slate-300 p-6 text-center">
                <UtensilsCrossed className="h-16 w-16 text-slate-300 mb-2" />
                <span className="text-xs font-semibold text-slate-400">Freshly Prepared Dish</span>
              </div>
            )}
            {item.isVegetarian && (
              <div className="absolute top-4 left-4 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md flex items-center gap-1.5">
                <Leaf className="h-3.5 w-3.5" /> Vegetarian
              </div>
            )}
          </div>

          {/* Right Column: Item Information & Customization */}
          <div className="flex flex-col">
            <div className="flex items-start justify-between gap-4 mb-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {item.name}
              </h1>
            </div>

            {item.sku && (
              <p className="text-[11px] text-slate-400 mb-2 font-mono uppercase tracking-wider">
                SKU: {item.sku}
              </p>
            )}

            <p className="text-slate-600 text-xs sm:text-sm mb-6 leading-relaxed">
              {item.description ||
                'Made fresh to order with choice ingredients by our expert culinary team.'}
            </p>

            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
              <div>
                <span className="text-xs text-slate-400 block font-medium uppercase">
                  Unit Price
                </span>
                <span className="text-3xl font-black text-slate-900">${basePrice.toFixed(2)}</span>
              </div>
              {item.prepTimeMinutes && (
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl">
                  <Clock className="h-3.5 w-3.5 text-slate-500" />
                  <span>{item.prepTimeMinutes} min prep</span>
                </div>
              )}
            </div>

            <div className="space-y-6 flex-1">
              {/* Quantity Selector */}
              <div className="flex items-center justify-between bg-slate-50/80 border border-slate-200/80 p-3 rounded-2xl">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider pl-1">
                  Quantity
                </span>
                <div className="flex items-center gap-3 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700 transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center font-extrabold text-slate-900 text-sm">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700 transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Option Groups / Add-ons */}
              {optionGroups.map((group: any) => (
                <div
                  key={group.id}
                  className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-slate-900 text-sm">{group.name}</h3>
                    <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      {group.isRequired ? 'Required' : 'Optional'}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {group.options.map((option: any) => {
                      const isSelected = selectedOptions[group.id]?.optionId === option.id;
                      return (
                        <label
                          key={option.id}
                          className={cn(
                            'flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all text-xs font-semibold',
                            isSelected
                              ? 'border-amber-400 bg-amber-400/10 text-slate-950 shadow-sm ring-1 ring-amber-400'
                              : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700',
                            !option.isAvailable && 'opacity-50 cursor-not-allowed bg-slate-50',
                          )}
                        >
                          <div className="flex items-center gap-2.5">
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
                              className="h-4 w-4 text-amber-500 focus:ring-amber-400"
                            />
                            <span
                              className={cn(
                                'font-bold',
                                !option.isAvailable && 'line-through text-slate-400',
                              )}
                            >
                              {option.name}
                            </span>
                          </div>
                          {Number(option.additionalPrice) > 0 && (
                            <span className="text-xs font-bold text-amber-600 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                              +${Number(option.additionalPrice).toFixed(2)}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Special Instructions */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Special Instructions
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="E.g. No sauce, extra crispy, allergy notes..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent resize-none font-medium placeholder-slate-400"
                  rows={2}
                />
              </div>

              {/* Total & Action Button */}
              <div className="border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Line Total
                  </span>
                  <span className="text-3xl font-black text-slate-900">
                    ${lineTotal.toFixed(2)}
                  </span>
                </div>
                <Button
                  onClick={handleAddToCart}
                  disabled={!item.isAvailable}
                  className={cn(
                    'w-full h-13 rounded-2xl font-black text-sm sm:text-base shadow-lg transition-all active:scale-95 border-0',
                    added
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-400/20',
                  )}
                >
                  {added ? (
                    <>
                      <Check className="h-5 w-5 mr-2" /> Added to Cart
                    </>
                  ) : (
                    `Add to Basket — $${lineTotal.toFixed(2)}`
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

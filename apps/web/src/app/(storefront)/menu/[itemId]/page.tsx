'use client';

import React, { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getMenuItemQueryOptions } from '@/lib/query-keys';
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
  const item: any = (data as any)?.data;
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
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-full" />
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
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/menu"
          className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Menu
        </Link>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="aspect-square rounded-lg overflow-hidden bg-slate-100 relative">
            {item.imageUrl ? (
              <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-slate-400">
                No image available
              </div>
            )}
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">{item.name}</h1>
            {item.sku && <p className="text-xs text-slate-500 mb-2">SKU: {item.sku}</p>}
            {item.description && <p className="text-slate-600 mb-4">{item.description}</p>}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold text-brand-600">${basePrice.toFixed(2)}</span>
              {item.prepTimeMinutes && (
                <span className="text-sm text-slate-500">{item.prepTimeMinutes} min</span>
              )}
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-slate-700">Quantity</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 rounded-md border border-slate-300 hover:bg-slate-50"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 rounded-md border border-slate-300 hover:bg-slate-50"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {optionGroups.map((group: any) => (
                <div key={group.id} className="border-t border-slate-200 pt-4">
                  <h3 className="font-medium text-slate-900 mb-1">{group.name}</h3>
                  <p className="text-xs text-slate-500 mb-3">
                    {group.isRequired ? 'Required' : 'Optional'}
                    {group.minSelect > 0 && ` • Min ${group.minSelect}`}
                    {group.maxSelect > 1 && ` • Max ${group.maxSelect}`}
                  </p>
                  <div className="space-y-2">
                    {group.options.map((option: any) => {
                      const isSelected = selectedOptions[group.id]?.optionId === option.id;
                      return (
                        <label
                          key={option.id}
                          className={cn(
                            'flex items-center justify-between p-3 rounded-md border cursor-pointer transition-colors',
                            isSelected
                              ? 'border-brand-600 bg-brand-50'
                              : 'border-slate-200 hover:border-slate-300',
                            !option.isAvailable && 'opacity-50 cursor-not-allowed',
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
                            <span
                              className={cn(
                                'text-sm',
                                !option.isAvailable && 'line-through text-slate-400',
                              )}
                            >
                              {option.name}
                            </span>
                          </div>
                          {option.additionalPrice > 0 && (
                            <span className="text-sm text-slate-600">
                              +${Number(option.additionalPrice).toFixed(2)}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Special Instructions
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special requests..."
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
                  rows={2}
                />
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-lg font-semibold text-slate-900">Total</span>
                  <span className="text-2xl font-bold text-brand-600">${lineTotal.toFixed(2)}</span>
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

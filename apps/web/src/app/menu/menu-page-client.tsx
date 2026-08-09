'use client';

import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { MenuItemCard } from '@/components/storefront/menu-item-card';
import { CategoryNav } from '@/components/storefront/category-nav';
import { CategorySkeleton, MenuItemSkeleton } from '@/components/ui/skeleton';
import { getMenuQueryOptions, getMenuItemsQueryOptions } from '@/lib/query-keys';
import { MenuCategory, MenuItem, unwrapApiResponse } from '@/lib/api';
import { Filter, X, Utensils, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function MenuPageClient() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const categoryFilter = searchParams.get('category') || '';
  const [showFilters, setShowFilters] = useState(false);
  const [dietaryFilters, setDietaryFilters] = useState({
    vegetarian: false,
    vegan: false,
    glutenFree: false,
  });

  const tenantId = 'demo-gourmet';

  const { data: categoriesData, isLoading: categoriesLoading } = useQuery(
    getMenuQueryOptions(tenantId),
  );
  const categories: MenuCategory[] = useMemo(
    () => unwrapApiResponse<MenuCategory[]>(categoriesData as any) || [],
    [categoriesData],
  );

  const itemFilters = useMemo(() => {
    const filters: Record<string, unknown> = { page: 1, limit: 50 };
    if (searchQuery) filters.search = searchQuery;
    if (categoryFilter) filters.categoryId = categoryFilter;
    return filters;
  }, [searchQuery, categoryFilter]);

  const { data: itemsData, isLoading: itemsLoading } = useQuery(
    getMenuItemsQueryOptions(tenantId, itemFilters),
  );
  const items = useMemo<MenuItem[]>(
    () => unwrapApiResponse<MenuItem[]>(itemsData as any) || [],
    [itemsData],
  );

  const filteredItems = useMemo(() => {
    if (!dietaryFilters.vegetarian && !dietaryFilters.vegan && !dietaryFilters.glutenFree) {
      return items;
    }
    return items.filter((item) => {
      if (dietaryFilters.vegetarian && !item.isVegetarian) return false;
      if (dietaryFilters.vegan && !item.isVegan) return false;
      if (dietaryFilters.glutenFree && !item.isGlutenFree) return false;
      return true;
    });
  }, [items, dietaryFilters]);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Dark top banner area matching reference header */}
      <div className="bg-gradient-to-r from-[#0B0C1E] via-[#12132A] to-[#1A1B3A] text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Full Kitchen Menu</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Our Dishes & Specials
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm mt-1">
                Showing {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''}
                {searchQuery && ` matching "${searchQuery}"`}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="bg-slate-900/80 border-slate-700 text-slate-200 hover:bg-slate-800 rounded-xl lg:hidden text-xs font-bold"
              >
                <Filter className="h-4 w-4 mr-1.5 text-amber-400" />
                Dietary Filters
              </Button>
            </div>
          </div>

          {/* Sticky horizontal category bar */}
          <div className="mt-8 pt-4 border-t border-slate-800/80">
            {categoriesLoading ? (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-9 w-28 bg-slate-800/60 rounded-xl animate-pulse shrink-0"
                  />
                ))}
              </div>
            ) : (
              <CategoryNav categories={categories} />
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar Filters */}
          <aside className="lg:w-64 flex-shrink-0 hidden lg:block">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm sticky top-24 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Filter className="h-4 w-4 text-amber-500" />
                <h3 className="font-bold text-slate-900 text-sm">Dietary Filters</h3>
              </div>
              <div className="space-y-3">
                {[
                  { key: 'vegetarian', label: 'Vegetarian' },
                  { key: 'vegan', label: 'Vegan' },
                  { key: 'glutenFree', label: 'Gluten Free' },
                ].map((filter) => {
                  const isChecked = dietaryFilters[filter.key as keyof typeof dietaryFilters];
                  return (
                    <label
                      key={filter.key}
                      className={cn(
                        'flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all text-xs font-semibold',
                        isChecked
                          ? 'bg-amber-400/10 border-amber-400 text-slate-950'
                          : 'bg-slate-50/50 border-slate-200/80 text-slate-600 hover:bg-slate-100',
                      )}
                    >
                      <span>{filter.label}</span>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) =>
                          setDietaryFilters((prev) => ({
                            ...prev,
                            [filter.key]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Mobile Filter Modal/Drawer */}
          {showFilters && (
            <div className="lg:hidden bg-white rounded-2xl border border-slate-200 p-5 shadow-xl mb-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Filter className="h-4 w-4 text-amber-500" /> Dietary Preferences
                </h3>
                <button onClick={() => setShowFilters(false)} aria-label="Close filters">
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { key: 'vegetarian', label: 'Vegetarian' },
                  { key: 'vegan', label: 'Vegan' },
                  { key: 'glutenFree', label: 'Gluten Free' },
                ].map((filter) => (
                  <label
                    key={filter.key}
                    className="flex items-center gap-2.5 p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={dietaryFilters[filter.key as keyof typeof dietaryFilters]}
                      onChange={(e) =>
                        setDietaryFilters((prev) => ({
                          ...prev,
                          [filter.key]: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                    />
                    <span className="text-xs font-semibold text-slate-700">{filter.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Menu Items Grid */}
          <div className="flex-1">
            {itemsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <MenuItemSkeleton key={i} />
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-8">
                <Utensils className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-900 font-bold text-lg">No menu items found</p>
                <p className="text-slate-400 text-sm mt-1">
                  Try adjusting your search query or dietary filters
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredItems.map((item) => (
                  <MenuItemCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { MenuItemCard } from '@/components/storefront/menu-item-card';
import { CategoryNav } from '@/components/storefront/category-nav';
import { CategorySkeleton, MenuItemSkeleton } from '@/components/ui/skeleton';
import { getMenuQueryOptions, getMenuItemsQueryOptions } from '@/lib/query-keys';
import { MenuCategory, MenuItem, unwrapApiResponse } from '@/lib/api';
import { Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
  const items = useMemo<MenuItem[]>(() => unwrapApiResponse<MenuItem[]>(itemsData as any) || [], [itemsData]);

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
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 flex-shrink-0">
            <div className="lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Categories</h2>
              {categoriesLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <CategorySkeleton key={i} />
                  ))}
                </div>
              ) : (
                <CategoryNav categories={categories} />
              )}
            </div>
          </aside>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Our Menu</h1>
                <p className="text-slate-600 mt-1">
                  {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''}
                  {searchQuery && ` for "${searchQuery}"`}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>

            <div className="lg:hidden mb-4">
              {showFilters && (
                <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-slate-900">Dietary Filters</h3>
                    <button onClick={() => setShowFilters(false)} aria-label="Close filters">
                      <X className="h-5 w-5 text-slate-400" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {[
                      { key: 'vegetarian', label: 'Vegetarian' },
                      { key: 'vegan', label: 'Vegan' },
                      { key: 'glutenFree', label: 'Gluten Free' },
                    ].map((filter) => (
                      <label key={filter.key} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={dietaryFilters[filter.key as keyof typeof dietaryFilters]}
                          onChange={(e) =>
                            setDietaryFilters((prev) => ({
                              ...prev,
                              [filter.key]: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
                        />
                        <span className="text-sm text-slate-700">{filter.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden lg:block bg-white rounded-lg border border-slate-200 p-4 mb-6">
              <h3 className="font-medium text-slate-900 mb-3">Dietary Filters</h3>
              <div className="flex gap-4">
                {[
                  { key: 'vegetarian', label: 'Vegetarian' },
                  { key: 'vegan', label: 'Vegan' },
                  { key: 'glutenFree', label: 'Gluten Free' },
                ].map((filter) => (
                  <label key={filter.key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dietaryFilters[filter.key as keyof typeof dietaryFilters]}
                      onChange={(e) =>
                        setDietaryFilters((prev) => ({
                          ...prev,
                          [filter.key]: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
                    />
                    <span className="text-sm text-slate-700">{filter.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {itemsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <MenuItemSkeleton key={i} />
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-slate-500 text-lg">No menu items found</p>
                <p className="text-slate-400 mt-2">Try adjusting your search or filters</p>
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

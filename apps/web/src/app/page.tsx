'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/useCartStore';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import StorefrontLayout from '@/components/storefront/storefront-layout';

export default function HomePage() {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const itemCount = useCartStore((state) => state.getItemCount());
  const getTotal = useCartStore((state) => state.getTotal);

  const featuredDishes = [
    {
      id: 'm1',
      menuItemId: 'm1',
      name: 'Truffle Mushroom Burger',
      price: 14.99,
      menuItemName: 'Truffle Mushroom Burger',
      unitPrice: 14.99,
      selectedOptions: [],
      lineTotal: 14.99,
    },
    {
      id: 'm2',
      menuItemId: 'm2',
      name: 'Artisan Margherita Pizza',
      price: 12.5,
      menuItemName: 'Artisan Margherita Pizza',
      unitPrice: 12.5,
      selectedOptions: [],
      lineTotal: 12.5,
    },
    {
      id: 'm3',
      menuItemId: 'm3',
      name: 'Avocado Crunch Salad',
      price: 9.99,
      menuItemName: 'Avocado Crunch Salad',
      unitPrice: 9.99,
      selectedOptions: [],
      lineTotal: 9.99,
    },
  ];

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const query = formData.get('search')?.toString().trim();
    if (query) {
      router.push(`/menu?search=${encodeURIComponent(query)}`);
    }
  };

  const handleAddToCart = (dish: typeof featuredDishes[0]) => {
    addItem({
      id: dish.id,
      menuItemId: dish.menuItemId,
      menuItemName: dish.name,
      menuItemImageUrl: undefined,
      unitPrice: dish.unitPrice,
      selectedOptions: [],
      notes: '',
      lineTotal: dish.lineTotal,
    });
  };

  return (
    <StorefrontLayout>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <section className="relative bg-white border-b border-slate-200">
          <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24 text-center">
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-tight">
              Fresh Food, <br className="hidden sm:block" />
              <span className="text-brand-600">Delivered Fast</span>
            </h1>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
              Order from our menu and get fresh meals prepared with quality ingredients.
            </p>

            <form onSubmit={handleSearch} className="mt-8 w-full max-w-lg mx-auto flex flex-col sm:flex-row gap-3">
              <input
                name="search"
                placeholder="Search menu..."
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent"
              />
              <Button type="submit" size="lg" className="h-12 px-6">
                Search
              </Button>
            </form>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href="/menu">
                <Button size="lg" variant="default">
                  View Menu
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link href="/admin">
                <Button size="lg" variant="outline">
                  Merchant Portal
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Featured Dishes</h2>
              <p className="mt-1 text-slate-600">Popular picks our guests love</p>
            </div>
            <Link href="/menu" className="hidden sm:inline-flex items-center text-sm font-medium text-brand-600 hover:text-brand-700">
              View full menu <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredDishes.map((dish) => (
              <Card key={dish.id} className="group border-slate-200 bg-white shadow-sm transition-all hover:shadow-md">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg text-slate-900 group-hover:text-brand-700 transition-colors">{dish.name}</CardTitle>
                  <p className="text-brand-600 font-bold font-mono text-lg mt-1">
                    ${dish.price.toFixed(2)}
                  </p>
                </CardHeader>
                <div className="px-6 pb-6 flex gap-3">
                  <Link href={`/menu/${dish.menuItemId}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      View Details
                    </Button>
                  </Link>
                  <Button
                    variant="default"
                    className="flex-1"
                    onClick={() => handleAddToCart(dish)}
                  >
                    Add to Cart
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-6 sm:hidden">
            <Link href="/menu">
              <Button variant="ghost" className="w-full">View full menu</Button>
            </Link>
          </div>
        </section>

        {itemCount > 0 && (
          <section className="mx-auto max-w-7xl px-6 pb-12">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-brand-50 text-brand-700 p-2 rounded-lg">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{itemCount} item{itemCount === 1 ? '' : 's'} in cart</p>
                  <p className="text-sm text-slate-600">Total: ${getTotal().toFixed(2)}</p>
                </div>
              </div>
              <Link href="/cart">
                <Button>
                  View Cart
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </section>
        )}
      </div>
    </StorefrontLayout>
  );
}

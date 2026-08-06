'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCartStore } from '@/store/useCartStore';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Utensils, ShoppingBag, ShieldCheck, Cpu, LayoutGrid, Zap } from 'lucide-react';

const quickSearchSchema = z.object({
  searchQuery: z.string().min(2, 'Enter at least 2 characters to search'),
});

type QuickSearchForm = z.infer<typeof quickSearchSchema>;

export default function HomePage() {
  const { items, addItem, getTotal } = useCartStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<QuickSearchForm>({
    resolver: zodResolver(quickSearchSchema),
  });

  const onSearchSubmit = (data: QuickSearchForm) => {
    alert(`Searching restaurants or dishes for: ${data.searchQuery}`);
  };

  const sampleDishes = [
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

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-500 text-slate-950 p-2 rounded-xl">
            <Utensils className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">OmniRest</span>
            <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              SaaS Monorepo
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-slate-800 px-4 py-2 rounded-lg border border-slate-700">
            <ShoppingBag className="h-4 w-4 text-emerald-400" />
            <span className="text-sm font-medium">Cart: {items.length} items</span>
            <span className="text-xs font-bold text-emerald-400 font-mono ml-1">
              (${getTotal().toFixed(2)})
            </span>
          </div>
          <Button variant="default">Merchant Portal</Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 py-16 max-w-7xl mx-auto w-full text-center flex flex-col items-center">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl leading-tight">
          Production-Oriented <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
            Restaurant Management SaaS System
          </span>
        </h1>
        <p className="mt-4 text-lg text-slate-400 max-w-2xl">
          Modular Monolith architecture built with Next.js 14, NestJS, Prisma ORM, Redis, BullMQ,
          Socket.IO, and Clean Architecture for multi-tenant online ordering.
        </p>

        {/* Quick Search Form using React Hook Form & Zod */}
        <form
          onSubmit={handleSubmit(onSearchSubmit)}
          className="mt-8 w-full max-w-lg flex flex-col sm:flex-row gap-3"
        >
          <div className="flex-1 flex flex-col text-left">
            <input
              {...register('searchQuery')}
              placeholder="Search cuisine, tenant slug, or menu..."
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {errors.searchQuery && (
              <span className="text-xs text-red-400 mt-1">{errors.searchQuery.message}</span>
            )}
          </div>
          <Button type="submit" className="h-12 px-6">
            Search
          </Button>
        </form>
      </section>

      {/* Sample Interactive Menu Section */}
      <section className="px-6 py-12 max-w-7xl mx-auto w-full">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <Zap className="h-5 w-5 text-emerald-400" /> Demo Ordering (Zustand State Test)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sampleDishes.map((dish) => (
            <Card key={dish.id} className="bg-slate-800/60 border-slate-700 text-slate-100">
              <CardHeader>
                <CardTitle className="text-lg text-white">{dish.name}</CardTitle>
                <p className="text-emerald-400 font-bold font-mono text-lg mt-1">
                  ${dish.price.toFixed(2)}
                </p>
              </CardHeader>
              <Button
                variant="outline"
                className="w-full mt-2 border-slate-600 text-slate-200 hover:bg-slate-700"
                onClick={() => addItem(dish)}
              >
                Add to Order
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* Tech Stack Highlights */}
      <section className="px-6 py-12 bg-slate-950/60 border-t border-b border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <div className="flex gap-4 items-start">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
              <Cpu className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-white">NestJS Modular Backend</h3>
              <p className="text-sm text-slate-400 mt-1">
                15 strict domain-driven modules with Prisma ORM, BullMQ, Redis caching & Socket.IO.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
              <LayoutGrid className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Next.js App Router</h3>
              <p className="text-sm text-slate-400 mt-1">
                React 18, Tailwind CSS, shadcn/ui, TanStack Query, Zustand, and Zod validation.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Enterprise Ready Ops</h3>
              <p className="text-sm text-slate-400 mt-1">
                Docker, Kubernetes, Terraform IaC, Prometheus, Grafana, and ELK stack integration.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto px-6 py-6 border-t border-slate-800 text-center text-sm text-slate-500">
        OmniRest SaaS Platform Monorepo Foundation &copy; 2026. Clean Architecture & Domain Driven
        Design.
      </footer>
    </main>
  );
}

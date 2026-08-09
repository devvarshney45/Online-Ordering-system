'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/useCartStore';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ShoppingBag,
  ArrowRight,
  Search,
  Sparkles,
  Clock,
  ShieldCheck,
  Star,
  UtensilsCrossed,
  Plus,
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const itemCount = useCartStore((state) => state.getItemCount());
  const getTotal = useCartStore((state) => state.getTotal);

  const featuredDishes = [
    {
      id: 'm1111111-1111-1111-1111-111111111111',
      menuItemId: 'm1111111-1111-1111-1111-111111111111',
      name: 'Truffle Bacon Cheeseburger',
      price: 14.99,
      menuItemName: 'Truffle Bacon Cheeseburger',
      unitPrice: 14.99,
      selectedOptions: [],
      lineTotal: 14.99,
      description:
        'Gourmet beef patty with sautéed truffle mushrooms, aged swiss cheese & garlic aioli.',
      prepTime: 15,
    },
    {
      id: 'm4444444-4444-4444-4444-444444444444',
      menuItemId: 'm4444444-4444-4444-4444-444444444444',
      name: 'Margherita Supreme Pizza',
      price: 12.5,
      menuItemName: 'Margherita Supreme Pizza',
      unitPrice: 12.5,
      selectedOptions: [],
      lineTotal: 12.5,
      description:
        'Slow-fermented sourdough crust topped with San Marzano tomato sauce & fresh mozzarella.',
      prepTime: 12,
    },
    {
      id: 'm2222222-2222-2222-2222-222222222222',
      menuItemId: 'm2222222-2222-2222-2222-222222222222',
      name: 'Beyond Meat Avocado Burger',
      price: 9.99,
      menuItemName: 'Beyond Meat Avocado Burger',
      unitPrice: 9.99,
      selectedOptions: [],
      lineTotal: 9.99,
      description:
        'Organic crisp greens, sliced hass avocado, toasted pumpkin seeds & citrus vinaigrette.',
      prepTime: 10,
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

  const handleAddToCart = (dish: (typeof featuredDishes)[0]) => {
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
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      {/* Dark Hero Section matching reference site dark theme */}
      <section className="relative bg-gradient-to-br from-[#0B0C1E] via-[#12132A] to-[#1A1B3A] text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-[#3B82F6]/10_1px,transparent_1px] [background-size:24px_24px] pointer-events-none opacity-40" />

        <div className="relative mx-auto max-w-6xl text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-amber-400 text-xs font-bold uppercase tracking-wider mb-6 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Online Ordering & Modern EPOS System</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-[1.15]">
            Fresh Gourmet Dishes, <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-transparent">
              Prepared & Delivered Fast
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Order directly from our master kitchen menu with seamless customization, instant pickup,
            or swift delivery straight to your table.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 w-full max-w-xl mx-auto flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                name="search"
                placeholder="Search burgers, pizza, salad, drinks..."
                className="w-full h-13 pl-11 pr-4 bg-slate-900/90 border border-slate-700 text-white placeholder-slate-400 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent text-sm shadow-inner transition-all"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-13 px-7 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold rounded-2xl shadow-lg shadow-amber-400/20 active:scale-95 transition-all text-sm"
            >
              Search
            </Button>
          </form>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/menu">
              <Button
                size="lg"
                className="h-12 px-7 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold rounded-xl shadow-lg shadow-amber-400/20 active:scale-95 transition-all flex items-center gap-2"
              >
                View Full Menu
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/admin">
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-7 bg-slate-900/70 hover:bg-slate-800 text-slate-200 border-slate-700 font-semibold rounded-xl transition-all"
              >
                Merchant Portal
              </Button>
            </Link>
          </div>

          {/* Highlights floating bar matching reference site banner */}
          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
            {[
              { icon: Clock, title: 'Fast Preparation', desc: '15-20 Min Avg' },
              { icon: ShieldCheck, title: 'QR Table Ordering', desc: 'Contactless Service' },
              { icon: Star, title: '4.9 Customer Rating', desc: 'Over 2,000 Reviews' },
              { icon: Sparkles, title: 'Kitchen Fresh', desc: '100% Quality Assurance' },
            ].map((item, index) => (
              <div
                key={index}
                className="bg-slate-900/60 backdrop-blur border border-slate-800 p-3.5 rounded-2xl flex items-center gap-3"
              >
                <div className="bg-amber-400/10 text-amber-400 p-2.5 rounded-xl shrink-0">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{item.title}</h4>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Dishes Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-block text-xs font-bold text-amber-600 tracking-wider uppercase mb-1">
              Guest Favorites
            </div>
            <h2 className="text-3xl font-black tracking-tight text-slate-900">Featured Dishes</h2>
            <p className="mt-1 text-sm text-slate-500">
              Popular picks our guests love and recommend
            </p>
          </div>
          <Link
            href="/menu"
            className="hidden sm:inline-flex items-center text-sm font-bold text-amber-600 hover:text-amber-700 transition-colors"
          >
            View full menu <ArrowRight className="ml-1.5 h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredDishes.map((dish) => (
            <Card
              key={dish.id}
              className="group border-slate-200/90 bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
            >
              <div className="aspect-[16/9] w-full bg-gradient-to-br from-slate-100 via-slate-50 to-amber-50/40 relative flex items-center justify-center p-6 border-b border-slate-100">
                <div className="bg-white p-4 rounded-2xl shadow-sm text-slate-400 group-hover:scale-110 group-hover:text-amber-500 transition-all duration-300">
                  <UtensilsCrossed className="h-10 w-10" />
                </div>
                <div className="absolute top-3 right-3 bg-slate-900/80 text-white text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur">
                  Chef&apos;s Choice
                </div>
              </div>

              <CardHeader className="p-5 pb-3">
                <div className="flex justify-between items-start gap-2">
                  <CardTitle className="text-lg font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                    {dish.name}
                  </CardTitle>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                  {dish.description}
                </p>
              </CardHeader>

              <div className="p-5 pt-2 mt-auto flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium uppercase">
                      Price
                    </span>
                    <span className="text-xl font-black text-slate-900">
                      ${dish.price.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                    ⏱ {dish.prepTime} min prep
                  </div>
                </div>

                <div className="flex gap-2 pt-1 border-t border-slate-100">
                  <Link href={`/menu/${dish.menuItemId}`} className="flex-1">
                    <Button
                      variant="outline"
                      className="w-full border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold h-10"
                    >
                      View Details
                    </Button>
                  </Link>
                  <Button
                    className="flex-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs h-10 shadow-sm border-0 transition-all active:scale-95"
                    onClick={() => handleAddToCart(dish)}
                  >
                    <Plus className="h-3.5 w-3.5 mr-1" /> Add to Cart
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-8 sm:hidden">
          <Link href="/menu">
            <Button
              variant="outline"
              className="w-full h-11 font-bold text-slate-700 border-slate-300 rounded-xl"
            >
              View full menu <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Floating Cart Indicator if items exist */}
      {itemCount > 0 && (
        <section className="sticky bottom-6 mx-auto max-w-4xl px-4 z-40">
          <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl p-4 sm:p-5 flex items-center justify-between gap-4 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="bg-amber-400 text-slate-950 p-2.5 rounded-xl font-bold">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div>
                <p className="font-extrabold text-sm sm:text-base text-white">
                  {itemCount} item{itemCount === 1 ? '' : 's'} in your basket
                </p>
                <p className="text-xs text-amber-400 font-semibold mt-0.5">
                  Subtotal: ${getTotal().toFixed(2)}
                </p>
              </div>
            </div>
            <Link href="/cart">
              <Button className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-5 py-2.5 h-11 rounded-xl shadow-lg transition-all active:scale-95 flex items-center gap-1.5 text-xs sm:text-sm">
                View Cart
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
  Plus,
} from 'lucide-react';

// Curated Unsplash food image pool mapped by dish keywords
const FOOD_IMAGE_POOL: { keywords: string[]; url: string }[] = [
  { keywords: ['burger', 'beef', 'smash', 'cheeseburger', 'bacon'], url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80' },
  { keywords: ['pizza', 'margherita', 'pepperoni', 'flatbread'], url: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600&q=80' },
  { keywords: ['pasta', 'spaghetti', 'penne', 'fettuccine', 'linguine', 'noodle'], url: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&q=80' },
  { keywords: ['salad', 'caesar', 'greens', 'vegetable', 'organic', 'avocado'], url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80' },
  { keywords: ['steak', 'ribeye', 'sirloin', 'tenderloin', 'grill'], url: 'https://images.unsplash.com/photo-1558030006-450675393462?w=600&q=80' },
  { keywords: ['chicken', 'grilled', 'wings', 'fried chicken', 'poultry', 'buffalo', 'crispy'], url: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=600&q=80' },
  { keywords: ['sushi', 'roll', 'sashimi', 'japanese', 'maki'], url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80' },
  { keywords: ['taco', 'burrito', 'mexican', 'quesadilla', 'nachos', 'wrap'], url: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80' },
  { keywords: ['curry', 'indian', 'masala', 'tikka', 'biryani', 'dal', 'paneer'], url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80' },
  { keywords: ['soup', 'bisque', 'chowder', 'broth', 'ramen'], url: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80' },
  { keywords: ['sandwich', 'sub', 'club', 'panini', 'baguette'], url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80' },
  { keywords: ['dessert', 'cake', 'chocolate', 'brownie', 'tiramisu', 'mousse'], url: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80' },
  { keywords: ['ice cream', 'gelato', 'sorbet', 'sundae'], url: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=600&q=80' },
  { keywords: ['seafood', 'fish', 'salmon', 'shrimp', 'prawn', 'lobster', 'crab'], url: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=600&q=80' },
  { keywords: ['breakfast', 'egg', 'pancake', 'waffle', 'omelette', 'french toast'], url: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600&q=80' },
  { keywords: ['coffee', 'latte', 'cappuccino', 'espresso', 'cold brew', 'iced', 'brew'], url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80' },
  { keywords: ['lemonade', 'juice', 'smoothie', 'drink', 'beverage', 'artisan', 'mint'], url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80' },
  { keywords: ['rice', 'fried rice', 'pilaf', 'risotto'], url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80' },
  { keywords: ['fries', 'wedge', 'potato', 'sweet potato', 'loaded', 'side', 'appetizer', 'starter', 'spring roll', 'dumpling'], url: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=600&q=80' },
  { keywords: ['lamb', 'mutton', 'kebab', 'shawarma', 'kofta'], url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80' },
  { keywords: ['vegan', 'tofu', 'tempeh', 'lentil', 'falafel', 'beyond', 'plant'], url: 'https://images.unsplash.com/photo-1512003867696-6d5ce6835040?w=600&q=80' },
];

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80',
  'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=600&q=80',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80',
  'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80',
  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&q=80',
];

function getFoodImage(name: string, description?: string, imageUrl?: string): string {
  if (imageUrl) return imageUrl;
  const searchText = `${name} ${description || ''}`.toLowerCase();
  for (const entry of FOOD_IMAGE_POOL) {
    if (entry.keywords.some((kw) => searchText.includes(kw))) {
      return entry.url;
    }
  }
  const hash = searchText.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
}

// Static premium featured dishes with curated images
const STATIC_FEATURED_DISHES = [
  {
    id: 'home-dish-1',
    menuItemId: 'home-dish-1',
    name: 'Truffle Bacon Cheeseburger',
    price: 14.99,
    description: 'Gourmet beef patty with sautéed truffle mushrooms, aged swiss cheese & garlic aioli.',
    prepTime: 15,
    badge: "Chef's Choice",
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
  },
  {
    id: 'home-dish-2',
    menuItemId: 'home-dish-2',
    name: 'Margherita Supreme Pizza',
    price: 12.50,
    description: 'Slow-fermented sourdough crust topped with San Marzano tomato sauce & fresh mozzarella.',
    prepTime: 12,
    badge: 'Best Seller',
    imageUrl: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600&q=80',
  },
  {
    id: 'home-dish-3',
    menuItemId: 'home-dish-3',
    name: 'Grilled Atlantic Salmon',
    price: 18.99,
    description: 'Pan-seared Atlantic salmon fillet with lemon herb butter, seasonal vegetables & saffron rice.',
    prepTime: 20,
    badge: 'Premium',
    imageUrl: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=600&q=80',
  },
];

interface ApiDish {
  id: string;
  name: string;
  price: string | number;
  description?: string;
  imageUrl?: string | null;
  prepTimeMinutes?: number;
}

export default function HomePage() {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const itemCount = useCartStore((state) => state.getItemCount());
  const getTotal = useCartStore((state) => state.getTotal);
  const [apiDishes, setApiDishes] = useState<ApiDish[]>([]);

  // Fetch real menu items from API for featured section
  useEffect(() => {
    fetch('http://localhost:3002/api/menu/items?limit=6', {
      headers: { 'x-tenant-id': 'demo-gourmet' },
    })
      .then((r) => r.json())
      .then((json) => {
        const items: ApiDish[] = json?.data || [];
        if (items.length >= 3) setApiDishes(items.slice(0, 3));
      })
      .catch(() => {/* use static fallback */});
  }, []);

  // Use real API dishes if loaded, otherwise use curated static dishes
  const featuredDishes = apiDishes.length >= 3
    ? apiDishes.map((d) => ({
        id: d.id,
        menuItemId: d.id,
        name: d.name,
        price: Number(d.price),
        description: d.description ?? '',
        prepTime: d.prepTimeMinutes ?? 15,
        badge: "Chef's Choice" as string,
        imageUrl: getFoodImage(d.name, d.description ?? '', d.imageUrl ?? undefined),
      }))
    : STATIC_FEATURED_DISHES;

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
      menuItemImageUrl: dish.imageUrl,
      unitPrice: dish.price,
      selectedOptions: [],
      notes: '',
      lineTotal: dish.price,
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
              className="group border-slate-200/90 bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
            >
              {/* Food Photo */}
              <div className="aspect-[4/3] w-full relative overflow-hidden bg-slate-100">
                <Image
                  src={dish.imageUrl || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80'}
                  alt={dish.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  unoptimized
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
                {/* Badge */}
                <div className="absolute top-3 right-3 bg-slate-900/80 text-white text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur border border-white/10">
                  {'badge' in dish ? (dish as any).badge : "Chef's Choice"}
                </div>
                {/* Price overlay on bottom */}
                <div className="absolute bottom-3 left-3">
                  <span className="text-white font-black text-lg drop-shadow-lg">${Number(dish.price).toFixed(2)}</span>
                </div>
              </div>

              <CardHeader className="p-5 pb-3">
                <div className="flex justify-between items-start gap-2">
                  <CardTitle className="text-base font-bold text-slate-900 group-hover:text-amber-600 transition-colors leading-snug">
                    {dish.name}
                  </CardTitle>
                  <div className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap flex-shrink-0">
                    ⏱ {dish.prepTime}m
                  </div>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                  {dish.description}
                </p>
              </CardHeader>

              <div className="p-5 pt-0 mt-auto">
                <div className="flex gap-2 border-t border-slate-100 pt-4">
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

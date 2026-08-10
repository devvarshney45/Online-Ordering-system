'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MenuItem } from '@/lib/api';
import { useCartStore } from '@/store/useCartStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Plus, Check, Clock, Leaf } from 'lucide-react';

// Curated Unsplash food image pool mapped by dish keywords
const FOOD_IMAGE_POOL: { keywords: string[]; url: string }[] = [
  { keywords: ['burger', 'beef', 'smash', 'cheeseburger'], url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80' },
  { keywords: ['pizza', 'margherita', 'pepperoni', 'flatbread'], url: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600&q=80' },
  { keywords: ['pasta', 'spaghetti', 'penne', 'fettuccine', 'linguine', 'noodle'], url: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&q=80' },
  { keywords: ['salad', 'caesar', 'greens', 'vegetable'], url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80' },
  { keywords: ['steak', 'ribeye', 'sirloin', 'tenderloin', 'grill'], url: 'https://images.unsplash.com/photo-1558030006-450675393462?w=600&q=80' },
  { keywords: ['chicken', 'grilled', 'wings', 'fried chicken', 'poultry'], url: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=600&q=80' },
  { keywords: ['sushi', 'roll', 'sashimi', 'japanese', 'maki'], url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80' },
  { keywords: ['taco', 'burrito', 'mexican', 'quesadilla', 'nachos', 'wrap'], url: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80' },
  { keywords: ['curry', 'indian', 'masala', 'tikka', 'biryani', 'dal', 'paneer'], url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80' },
  { keywords: ['soup', 'bisque', 'chowder', 'broth', 'ramen'], url: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80' },
  { keywords: ['sandwich', 'sub', 'club', 'panini', 'baguette'], url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80' },
  { keywords: ['dessert', 'cake', 'chocolate', 'brownie', 'tiramisu', 'mousse'], url: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80' },
  { keywords: ['ice cream', 'gelato', 'sorbet', 'sundae'], url: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=600&q=80' },
  { keywords: ['seafood', 'fish', 'salmon', 'shrimp', 'prawn', 'lobster', 'crab'], url: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=600&q=80' },
  { keywords: ['breakfast', 'egg', 'pancake', 'waffle', 'omelette', 'french toast'], url: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600&q=80' },
  { keywords: ['coffee', 'latte', 'cappuccino', 'espresso', 'drink', 'beverage', 'juice', 'smoothie'], url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80' },
  { keywords: ['rice', 'fried rice', 'pilaf', 'risotto'], url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80' },
  { keywords: ['fries', 'side', 'appetizer', 'starter', 'spring roll', 'dumpling'], url: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=600&q=80' },
  { keywords: ['lamb', 'mutton', 'kebab', 'shawarma', 'kofta'], url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80' },
  { keywords: ['vegan', 'tofu', 'tempeh', 'lentil', 'falafel'], url: 'https://images.unsplash.com/photo-1512003867696-6d5ce6835040?w=600&q=80' },
];

// Deterministic fallback images by item index
const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80',
  'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=600&q=80',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80',
  'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80',
  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&q=80',
];

/** Pick best matching food image from pool based on item name / description */
function getFoodImage(item: MenuItem): string {
  if (item.imageUrl) return item.imageUrl;

  const searchText = `${item.name} ${item.description || ''}`.toLowerCase();

  for (const entry of FOOD_IMAGE_POOL) {
    if (entry.keywords.some((kw) => searchText.includes(kw))) {
      return entry.url;
    }
  }

  // Deterministic fallback based on item name hash
  const hash = searchText.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
}

export function MenuItemCard({ item }: { item: MenuItem }) {
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const imageUrl = imgError ? FALLBACK_IMAGES[0] : getFoodImage(item);

  const handleAddToCart = () => {
    if (!item.isAvailable) return;
    addItem({
      id: item.id,
      menuItemId: item.id,
      menuItemName: item.name,
      menuItemImageUrl: imageUrl,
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
        <Image
          src={imageUrl}
          alt={item.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImgError(true)}
          unoptimized
        />

        {/* gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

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

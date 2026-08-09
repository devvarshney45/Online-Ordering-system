'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/useCartStore';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const getSubtotal = useCartStore((state) => state.getSubtotal);
  const getTax = useCartStore((state) => state.getTax);
  const getTotal = useCartStore((state) => state.getTotal);
  const loadCart = useCartStore((state) => state.loadCart);

  useEffect(() => {
    setMounted(true);
    void loadCart();
  }, [loadCart]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center p-4">
        <div className="animate-pulse text-slate-400 font-semibold text-sm">Loading basket...</div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center p-4">
        <div className="text-center max-w-md w-full bg-white rounded-3xl border border-slate-200/90 p-10 shadow-xl">
          <div className="bg-gradient-to-tr from-amber-400/20 to-amber-100 rounded-2xl w-20 h-20 flex items-center justify-center mx-auto mb-5 text-amber-600 shadow-sm">
            <ShoppingBag className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 mb-2">Your Basket is Empty</h1>
          <p className="text-slate-500 text-xs sm:text-sm mb-6 leading-relaxed">
            Explore our delicious menu items and add your favorite dishes to build your order.
          </p>
          <Link href="/menu">
            <Button
              size="lg"
              className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-2xl h-12 shadow-md border-0 active:scale-95 transition-all"
            >
              Browse Menu &rarr;
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8 pb-20">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/70 text-slate-700 text-[11px] font-bold uppercase tracking-wider mb-2">
              <Sparkles className="h-3 w-3 text-amber-500" />
              <span>Review Order</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Your Basket</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {items.length} item{items.length === 1 ? '' : 's'} ready for checkout
            </p>
          </div>
          <button
            onClick={clearCart}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-2 rounded-xl transition-colors"
          >
            Clear Basket
          </button>
        </div>

        <div className="space-y-4 mb-8">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-extrabold text-slate-900 text-base">{item.menuItemName}</h3>
                  {item.selectedOptions && item.selectedOptions.length > 0 && (
                    <p className="text-xs text-slate-500 mt-1 font-medium bg-slate-50 px-2.5 py-1 rounded-lg w-max border border-slate-100">
                      Options: {item.selectedOptions.map((opt) => opt.optionName).join(', ')}
                    </p>
                  )}
                  {item.notes && (
                    <p className="text-xs text-slate-400 mt-1 italic">Note: {item.notes}</p>
                  )}
                  <p className="text-slate-900 font-black text-lg mt-3">
                    ${(item.unitPrice * item.quantity).toFixed(2)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="h-8 w-8 flex items-center justify-center rounded-lg bg-white text-slate-700 hover:bg-slate-200 transition-colors shadow-xs"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-7 text-center font-extrabold text-slate-900 text-xs">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="h-8 w-8 flex items-center justify-center rounded-lg bg-white text-slate-700 hover:bg-slate-200 transition-colors shadow-xs"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="h-9 w-9 flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xl space-y-6">
          <h2 className="font-extrabold text-slate-900 text-lg border-b border-slate-100 pb-3">
            Payment Summary
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between text-xs sm:text-sm text-slate-600 font-medium">
              <span>Subtotal</span>
              <span className="font-bold text-slate-900">${getSubtotal().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm text-slate-600 font-medium">
              <span>Estimated Tax</span>
              <span className="font-bold text-slate-900">${getTax().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base sm:text-lg font-black border-t border-slate-100 pt-4 text-slate-900">
              <span>Grand Total</span>
              <span className="text-2xl text-slate-900">${getTotal().toFixed(2)}</span>
            </div>
          </div>
          <Button
            onClick={() => router.push('/checkout')}
            className="w-full h-13 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-base rounded-2xl shadow-lg shadow-amber-400/20 active:scale-95 transition-all flex items-center justify-center gap-2 border-0"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Utensils,
  ShoppingCart,
  Trash2,
  CreditCard,
  DollarSign,
  CheckCircle2,
  Search,
  Plus,
  Minus,
} from 'lucide-react';

export default function PosPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [orderType, setOrderType] = useState<'DINE_IN' | 'TAKEAWAY' | 'DELIVERY'>('DINE_IN');
  const [tableNumber, setTableNumber] = useState('1');
  const [cart, setCart] = useState<{ id: string; name: string; price: number; quantity: number }[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const branchId = 'b1111111-1111-1111-1111-111111111111';

  useEffect(() => {
    const fetchPosData = async () => {
      setLoading(true);
      try {
        const [catData, itemData] = await Promise.all([
          api.get<any[]>('/menu/categories'),
          api.get<any>('/menu/items?page=1&limit=100'),
        ]);
        setCategories(catData || []);
        const rawItems = itemData?.data || itemData || [];
        setItems(rawItems);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchPosData();
  }, []);

  const addToCart = (item: any) => {
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      setCart(cart.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c)));
    } else {
      setCart([...cart, { id: item.id, name: item.name, price: Number(item.price), quantity: 1 }]);
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(
      cart
        .map((c) => {
          if (c.id === id) {
            const newQty = c.quantity + delta;
            return newQty > 0 ? { ...c, quantity: newQty } : null;
          }
          return c;
        })
        .filter(Boolean) as any,
    );
  };

  const subtotal = cart.reduce((acc, c) => acc + c.price * c.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleCheckout = async (paymentMethod: 'CASH' | 'CARD') => {
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const orderPayload = {
        branchId,
        type: orderType,
        tableNumber: orderType === 'DINE_IN' ? tableNumber : undefined,
        items: cart.map((c) => ({
          menuItemId: c.id,
          quantity: c.quantity,
          unitPrice: c.price,
        })),
        notes: `POS Direct Order (${paymentMethod})`,
      };

      const createdOrder: any = await api.post('/orders', orderPayload);

      addToast({
        title: `Order #${createdOrder?.orderNumber || 'Success'} Created`,
        description: `Billed $${total.toFixed(2)} via ${paymentMethod}`,
        variant: 'success',
      });

      setCart([]);
    } catch (err: any) {
      addToast({ title: 'POS Checkout Failed', description: err.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesCat = !selectedCategory || item.categoryId === selectedCategory;
    const matchesQuery =
      !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col lg:flex-row bg-slate-100 overflow-hidden">
      {/* Left: Menu Items Selector */}
      <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4">
        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
            <Input
              placeholder="Search POS items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            <Button
              size="sm"
              variant={selectedCategory === null ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(null)}
              className="font-bold text-xs"
            >
              All Items
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat.id}
                size="sm"
                variant={selectedCategory === cat.id ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(cat.id)}
                className="font-bold text-xs shrink-0"
              >
                {cat.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        {loading ? (
          <p className="text-xs text-slate-500 p-4">Loading POS terminal menu...</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredItems.map((item) => (
              <Card
                key={item.id}
                onClick={() => addToCart(item)}
                className="p-3 bg-white border border-slate-200 hover:border-amber-400 cursor-pointer transition-all hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <span className="font-bold text-slate-900 text-sm block line-clamp-1">
                    {item.name}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {item.category?.name || 'Main'}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-black text-amber-600 text-sm">
                    ${Number(item.price).toFixed(2)}
                  </span>
                  <div className="bg-amber-400 text-slate-950 p-1 rounded-lg">
                    <Plus className="h-3.5 w-3.5" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Right: Cart & Billing Panel */}
      <div className="w-full lg:w-96 bg-white border-l border-slate-200 p-4 flex flex-col justify-between shadow-xl">
        <div>
          <div className="flex items-center justify-between border-b pb-3 mb-3">
            <h2 className="font-black text-lg text-slate-900 flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-amber-500" /> POS Order Bill
            </h2>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCart([])}
              className="text-xs text-rose-500 h-7"
            >
              Clear
            </Button>
          </div>

          {/* Order Type & Table Selection */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            {(['DINE_IN', 'TAKEAWAY', 'DELIVERY'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setOrderType(t)}
                className={`py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                  orderType === t
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {t.replace('_', ' ')}
              </button>
            ))}
          </div>

          {orderType === 'DINE_IN' && (
            <div className="flex items-center gap-2 mb-3 bg-slate-50 p-2 rounded-lg border">
              <span className="text-xs font-bold text-slate-600">Table #:</span>
              <Input
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="h-7 w-20 text-xs font-bold text-center bg-white"
              />
            </div>
          )}

          {/* Cart Items List */}
          <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
            {cart.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">
                Select items on left to build bill.
              </p>
            ) : (
              cart.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                >
                  <div className="flex-1 pr-2">
                    <span className="font-bold text-slate-900 block truncate">{c.name}</span>
                    <span className="text-slate-500 font-mono">${c.price.toFixed(2)} each</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQuantity(c.id, -1)}
                      className="p-1 hover:bg-slate-200 rounded"
                    >
                      <Minus className="h-3 w-3 text-slate-600" />
                    </button>
                    <span className="font-bold px-1.5">{c.quantity}</span>
                    <button
                      onClick={() => updateQuantity(c.id, 1)}
                      className="p-1 hover:bg-slate-200 rounded"
                    >
                      <Plus className="h-3 w-3 text-slate-600" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Totals & Quick Checkout */}
        <div className="border-t pt-3 space-y-3 mt-4">
          <div className="space-y-1 text-xs text-slate-600 font-medium">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-black text-slate-900 pt-1 border-t">
              <span>Total Bill</span>
              <span className="text-amber-600">${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button
              onClick={() => handleCheckout('CASH')}
              disabled={cart.length === 0 || submitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-10"
            >
              <DollarSign className="h-4 w-4 mr-1" /> Pay Cash
            </Button>
            <Button
              onClick={() => handleCheckout('CARD')}
              disabled={cart.length === 0 || submitting}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-10"
            >
              <CreditCard className="h-4 w-4 mr-1" /> Pay Card
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

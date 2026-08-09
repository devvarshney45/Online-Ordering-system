'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ClipboardList, Plus, RefreshCw, AlertTriangle, Truck } from 'lucide-react';

export default function InventoryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('kg');
  const [unitCost, setUnitCost] = useState('');
  const { addToast } = useToast();

  const branchId = 'b1111111-1111-1111-1111-111111111111';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [iData, sData] = await Promise.all([
        api.get<any[]>(`/inventory/branch/${branchId}`),
        api.get<any[]>('/inventory/suppliers'),
      ]);
      setItems(iData || []);
      setSuppliers(sData || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !quantity) return;
    try {
      await api.post(`/inventory/branch/${branchId}`, {
        name,
        unit,
        quantity: parseFloat(quantity),
        unitCost: parseFloat(unitCost) || 0,
      });
      addToast({ title: 'Stock item added successfully', variant: 'success' });
      setName('');
      setQuantity('');
      setUnitCost('');
      fetchData();
    } catch (err: any) {
      addToast({ title: 'Failed to add item', description: err.message, variant: 'destructive' });
    }
  };

  const updateQuantity = async (itemId: string, currentQty: number, delta: number) => {
    const newQty = Math.max(0, currentQty + delta);
    try {
      await api.patch(`/inventory/${itemId}/stock`, { quantity: newQty });
      addToast({ title: 'Stock updated', variant: 'success' });
      fetchData();
    } catch (err: any) {
      addToast({ title: 'Stock update failed', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-amber-500" />
            Stock & Inventory Management
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Ingredient stock tracking, minimum reorder alerts, and supplier purchase orders.
          </p>
        </div>
        <Button onClick={fetchData} variant="outline" size="sm" className="gap-2">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Add Stock Form */}
      <Card className="p-4 bg-white shadow-sm border border-slate-200">
        <h2 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
          <Plus className="h-4 w-4 text-emerald-600" /> Add Raw Ingredient / Stock
        </h2>
        <form onSubmit={handleAddItem} className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Ingredient Name (e.g. Tomato Sauce)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-56"
          />
          <Input
            type="number"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-28"
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="h-10 px-3 rounded-md border border-slate-300 text-xs font-medium bg-white"
          >
            <option value="kg">kg</option>
            <option value="liters">liters</option>
            <option value="pcs">pcs</option>
            <option value="boxes">boxes</option>
          </select>
          <Input
            type="number"
            placeholder="Unit Cost ($)"
            value={unitCost}
            onChange={(e) => setUnitCost(e.target.value)}
            className="w-32"
          />
          <Button
            type="submit"
            className="bg-amber-400 text-slate-950 hover:bg-amber-500 font-bold"
          >
            Add Stock
          </Button>
        </form>
      </Card>

      {/* Inventory Items List */}
      <Card className="p-4 bg-white border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-3">Live Stock Inventory</h2>
        {loading ? (
          <p className="text-xs text-slate-500">Loading inventory...</p>
        ) : items.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">No stock items added yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b">
                <tr>
                  <th className="p-3">Ingredient</th>
                  <th className="p-3">In Stock</th>
                  <th className="p-3">Unit</th>
                  <th className="p-3">Unit Cost</th>
                  <th className="p-3">Reorder Alert</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((i) => {
                  const isLow = Number(i.quantity) <= Number(i.minReorderLevel);
                  return (
                    <tr key={i.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900 flex items-center gap-2">
                        {isLow && <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />}
                        {i.name}
                      </td>
                      <td className="p-3 font-bold text-slate-900">
                        {Number(i.quantity).toFixed(2)}
                      </td>
                      <td className="p-3 text-slate-500">{i.unit}</td>
                      <td className="p-3 text-slate-700">${Number(i.unitCost).toFixed(2)}</td>
                      <td className="p-3">
                        {isLow ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold">
                            LOW STOCK
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                            OK
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right space-x-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateQuantity(i.id, Number(i.quantity), -1)}
                          className="h-7 px-2 text-xs"
                        >
                          -1
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateQuantity(i.id, Number(i.quantity), 5)}
                          className="h-7 px-2 text-xs bg-emerald-50 text-emerald-800"
                        >
                          +5
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

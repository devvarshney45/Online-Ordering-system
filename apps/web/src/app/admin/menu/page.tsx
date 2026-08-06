'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Edit, Trash2, GripVertical, ArrowLeft, Eye } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useToast } from '@/components/ui/toast';

export default function AdminMenuPage() {
  const tenantId = 'demo-gourmet';
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [categoryStatus, setCategoryStatus] = useState('ACTIVE');

  const { data: categoriesData, isLoading } = useQuery({
    queryKey: ['menu', 'categories', tenantId],
    queryFn: async () => {
      return api.get<{ data: any[] }>(`/menu/categories`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
  });
  const categories: any[] = (categoriesData as any)?.data || [];

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string; status: string }) => {
      return api.post('/menu/categories', data, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu', 'categories', tenantId] });
      setIsCreating(false);
      setCategoryName('');
      setCategoryDescription('');
      addToast({ title: 'Category created', variant: 'success' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { name?: string; description?: string; status?: string } }) => {
      return api.patch(`/menu/categories/${id}`, data, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu', 'categories', tenantId] });
      setEditingCategory(null);
      addToast({ title: 'Category updated', variant: 'success' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/menu/categories/${id}`, {
        'x-tenant-id': tenantId,
        Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu', 'categories', tenantId] });
      addToast({ title: 'Category deleted', variant: 'success' });
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      name: categoryName,
      description: categoryDescription || undefined,
      status: categoryStatus,
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    updateMutation.mutate({
      id: editingCategory.id,
      data: {
        name: categoryName,
        description: categoryDescription || undefined,
        status: categoryStatus,
      },
    });
  };

  const startEdit = (category: any) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryDescription(category.description || '');
    setCategoryStatus(category.status);
  };

  const cancelEdit = () => {
    setEditingCategory(null);
    setCategoryName('');
    setCategoryDescription('');
    setCategoryStatus('ACTIVE');
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Menu Categories</h1>
        </div>
        {!isCreating && !editingCategory && (
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4 mr-1" />
            Add Category
          </Button>
        )}
      </div>

      {(isCreating || editingCategory) && (
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            {editingCategory ? 'Edit Category' : 'New Category'}
          </h2>
          <form onSubmit={editingCategory ? handleUpdate : handleCreate} className="space-y-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={categoryDescription}
                onChange={(e) => setCategoryDescription(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
                rows={2}
              />
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                value={categoryStatus}
                onChange={(e) => setCategoryStatus(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingCategory ? 'Update' : 'Create'}
              </Button>
              <Button type="button" variant="outline" onClick={cancelEdit}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No categories found</div>
        ) : (
          <div className="divide-y divide-slate-200">
            {categories.map((category) => (
              <div key={category.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <GripVertical className="h-5 w-5 text-slate-400" />
                  <div>
                    <p className="font-medium text-slate-900">{category.name}</p>
                    {category.description && (
                      <p className="text-sm text-slate-500">{category.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', category.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800')}>
                    {category.status}
                  </span>
                  <Link href={`/admin/menu/items?categoryId=${category.id}`}>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      Items
                    </Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => startEdit(category)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate(category.id)}>
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(' ');
}

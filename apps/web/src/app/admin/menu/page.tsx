'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  Eye,
  ChevronUp,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';
import { useAdminRequest } from '@/hooks/useAdminRequest';
import { useToast } from '@/components/ui/toast';
import { getErrorMessage, unwrapList } from '@/lib/admin';
import { cn } from '@/lib/utils';

interface MenuCategory {
  id: string;
  tenantId?: string;
  name: string;
  description?: string;
  displayOrder?: number;
  status?: string;
}

const CATEGORY_STATUSES = ['ACTIVE', 'INACTIVE'] as const;

export default function AdminMenuPage() {
  const { tenantId, headers } = useAdminRequest();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [isCreating, setIsCreating] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [categoryStatus, setCategoryStatus] = useState('ACTIVE');

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'menu', 'categories', tenantId],
    queryFn: async () => {
      return api.get<MenuCategory[] | { data: MenuCategory[] }>('/menu/categories', headers);
    },
    enabled: Boolean(headers.Authorization),
  });

  const categories = useMemo<MenuCategory[]>(() => unwrapList<MenuCategory>(data), [data]);

  const invalidateCategories = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'menu', 'categories', tenantId] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'menu', 'items', tenantId] });
  };

  const createMutation = useMutation({
    mutationFn: async (payload: { name: string; description?: string; status: string }) => {
      return api.post('/menu/categories', payload, headers);
    },
    onSuccess: () => {
      invalidateCategories();
      setIsCreating(false);
      setCategoryName('');
      setCategoryDescription('');
      setCategoryStatus('ACTIVE');
      addToast({ title: 'Category created', variant: 'success' });
    },
    onError: (err) => {
      addToast({
        title: 'Create failed',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data: payload,
    }: {
      id: string;
      data: Partial<Pick<MenuCategory, 'name' | 'description' | 'status'>>;
    }) => {
      return api.patch(`/menu/categories/${id}`, payload, headers);
    },
    onSuccess: () => {
      invalidateCategories();
      setEditingCategory(null);
      addToast({ title: 'Category updated', variant: 'success' });
    },
    onError: (err) => {
      addToast({
        title: 'Update failed',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/menu/categories/${id}`, headers);
    },
    onSuccess: () => {
      invalidateCategories();
      addToast({ title: 'Category deleted', variant: 'success' });
    },
    onError: (err) => {
      addToast({
        title: 'Delete failed',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async (ordered: MenuCategory[]) => {
      return api.patch(
        '/menu/categories/reorder',
        {
          categoryOrders: ordered.map((category, index) => ({
            id: category.id,
            displayOrder: index,
          })),
        },
        headers,
      );
    },
    onSuccess: () => {
      invalidateCategories();
    },
    onError: (err) => {
      addToast({
        title: 'Reorder failed',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    },
  });

  const moveCategory = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const reordered = [...categories];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    reorderMutation.mutate(reordered);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      name: categoryName.trim(),
      description: categoryDescription.trim() || undefined,
      status: categoryStatus,
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    updateMutation.mutate({
      id: editingCategory.id,
      data: {
        name: categoryName.trim(),
        description: categoryDescription.trim() || undefined,
        status: categoryStatus,
      },
    });
  };

  const startEdit = (category: MenuCategory) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryDescription(category.description || '');
    setCategoryStatus(category.status || 'ACTIVE');
  };

  const cancelEdit = () => {
    setEditingCategory(null);
    setCategoryName('');
    setCategoryDescription('');
    setCategoryStatus('ACTIVE');
    setIsCreating(false);
  };

  const handleDelete = (category: MenuCategory) => {
    if (
      window.confirm(
        `Delete category "${category.name}"? Existing menu items will be kept but the category is removed.`,
      )
    ) {
      deleteMutation.mutate(category.id);
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Menu Categories</h1>
            <p className="text-sm text-slate-500">Organize and reorder your menu structure</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 mr-1 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {!isCreating && !editingCategory && (
            <Button
              onClick={() => {
                setIsCreating(true);
                setEditingCategory(null);
              }}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Category
            </Button>
          )}
        </div>
      </div>

      {(isCreating || editingCategory) && (
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            {editingCategory ? 'Edit Category' : 'New Category'}
          </h2>
          <form onSubmit={editingCategory ? handleUpdate : handleCreate} className="space-y-4">
            <div>
              <Label htmlFor="category-name">Name</Label>
              <Input
                id="category-name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="category-description">Description</Label>
              <textarea
                id="category-description"
                value={categoryDescription}
                onChange={(e) => setCategoryDescription(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
                rows={2}
              />
            </div>
            <div>
              <Label htmlFor="category-status">Status</Label>
              <select
                id="category-status"
                value={categoryStatus}
                onChange={(e) => setCategoryStatus(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                {CATEGORY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status === 'ACTIVE' ? 'Active' : 'Inactive'}
                  </option>
                ))}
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
        ) : isError ? (
          <div className="p-12 text-center">
            <p className="text-red-600 mb-4">{getErrorMessage(error)}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-500 mb-4">No categories found</p>
            <Button
              onClick={() => {
                setIsCreating(true);
                setEditingCategory(null);
              }}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add your first category
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {categories.map((category, index) => (
              <div
                key={category.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex flex-col">
                    <button
                      onClick={() => moveCategory(index, -1)}
                      disabled={index === 0 || reorderMutation.isPending}
                      className="text-slate-400 hover:text-brand-600 disabled:opacity-30 transition-colors"
                      aria-label={`Move ${category.name} up`}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => moveCategory(index, 1)}
                      disabled={index === categories.length - 1 || reorderMutation.isPending}
                      className="text-slate-400 hover:text-brand-600 disabled:opacity-30 transition-colors"
                      aria-label={`Move ${category.name} down`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{category.name}</p>
                    {category.description && (
                      <p className="text-sm text-slate-500">{category.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                      category.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200',
                    )}
                  >
                    {category.status || 'ACTIVE'}
                  </span>
                  <Link href={`/admin/menu/items?categoryId=${category.id}`}>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      Items
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startEdit(category)}
                    aria-label={`Edit ${category.name}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(category)}
                    aria-label={`Delete ${category.name}`}
                  >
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

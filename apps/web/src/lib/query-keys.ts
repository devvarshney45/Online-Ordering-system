import { queryOptions } from '@tanstack/react-query';

export const queryKeys = {
  menu: {
    categories: (tenantId: string) => ['menu', 'categories', tenantId] as const,
    items: (tenantId: string, filters?: Record<string, unknown>) =>
      ['menu', 'items', tenantId, filters] as const,
    item: (tenantId: string, itemId: string) => ['menu', 'item', tenantId, itemId] as const,
  },
  cart: {
    session: (tenantId: string, sessionId: string, branchId?: string) =>
      ['cart', tenantId, sessionId, branchId] as const,
  },
  orders: {
    list: (tenantId: string, userId?: string) => ['orders', tenantId, userId] as const,
    detail: (tenantId: string, orderId: string) => ['orders', tenantId, 'detail', orderId] as const,
  },
  auth: {
    me: ['auth', 'me'] as const,
  },
  branches: {
    list: (tenantId: string) => ['branches', tenantId] as const,
  },
};

export function getMenuQueryOptions(tenantId: string) {
  return queryOptions({
    queryKey: queryKeys.menu.categories(tenantId),
    queryFn: async () => {
      const { api } = await import('@/lib/api');
      return api.get<{ data: unknown[] }>(`/menu/categories`, {
        'x-tenant-id': tenantId,
      });
    },
  });
}

export function getMenuItemsQueryOptions(tenantId: string, filters?: Record<string, unknown>) {
  return queryOptions({
    queryKey: queryKeys.menu.items(tenantId, filters),
    queryFn: async () => {
      const { api } = await import('@/lib/api');
      const params = new URLSearchParams();
      Object.entries(filters || {}).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
      const queryString = params.toString();
      return api.get<{ data: unknown[]; meta: unknown }>(
        `/menu/items${queryString ? `?${queryString}` : ''}`,
        {
          'x-tenant-id': tenantId,
        },
      );
    },
  });
}

export function getMenuItemQueryOptions(tenantId: string, itemId: string) {
  return queryOptions({
    queryKey: queryKeys.menu.item(tenantId, itemId),
    queryFn: async () => {
      const { api } = await import('@/lib/api');
      return api.get<{ data: unknown }>(`/menu/items/${itemId}`, {
        'x-tenant-id': tenantId,
      });
    },
  });
}

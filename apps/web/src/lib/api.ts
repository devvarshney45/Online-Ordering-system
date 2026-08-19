import { useAuthStore } from '@/store/useAuthStore';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002/api';

async function refreshAuthToken(): Promise<{ accessToken: string; refreshToken: string }> {
  if (typeof window === 'undefined') {
    throw new Error('Cannot refresh token on server');
  }

  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  const response = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: response.statusText }));
    const message =
      errorData.error?.message ||
      errorData.message ||
      (typeof errorData.error === 'string' ? errorData.error : undefined);
    throw new Error(message || 'Failed to refresh auth tokens');
  }

  const data = await response.json();
  if (!data?.accessToken || !data?.refreshToken) {
    throw new Error('Refresh response did not contain tokens');
  }

  useAuthStore.getState().setTokens(data.accessToken, data.refreshToken);
  return data;
}

async function request<T>(path: string, options: RequestInit = {}, retry = false): Promise<T> {
  const url = `${API_BASE}${path}`;
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('auth_token') || localStorage.getItem('accessToken')
      : null;
  const rawHeaders = (options.headers as Record<string, string>) || {};
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...rawHeaders,
  };

  const effectiveTenantId = useAuthStore.getState().user?.tenantId || 'demo-gourmet';
  const hasTenantHeader = Object.keys(rawHeaders).some(
    (name) => name.toLowerCase() === 'x-tenant-id',
  );
  const hasAuthHeader = Object.keys(rawHeaders).some(
    (name) => name.toLowerCase() === 'authorization',
  );

  if (!hasTenantHeader) {
    headers['x-tenant-id'] = effectiveTenantId;
  }
  if (!hasAuthHeader && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401 && !retry && typeof window !== 'undefined') {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      try {
        const tokens = await refreshAuthToken();
        const updatedOptions = {
          ...options,
          headers: {
            ...(options.headers as Record<string, string> || {}),
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        };
        return request(path, updatedOptions, true);
      } catch (refreshError) {
        useAuthStore.getState().logout();
      }
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: response.statusText }));
    const message =
      errorData.error?.message ||
      errorData.message ||
      (typeof errorData.error === 'string' ? errorData.error : undefined);
    throw new Error(message || `HTTP ${response.status}`);
  }

  return response.json();
}

export function unwrapApiResponse<T>(
  payload: T | { data: T; meta?: unknown } | undefined,
): T | undefined {
  if (!payload) return undefined;
  if (typeof payload === 'object' && 'data' in payload && !Array.isArray(payload)) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const api = {
  get: <T>(path: string, headers?: Record<string, string>) =>
    request<T>(path, { method: 'GET', headers }),
  post: <T>(path: string, body: unknown, headers?: Record<string, string>) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body), headers }),
  patch: <T>(path: string, body: unknown, headers?: Record<string, string>) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body), headers }),
  delete: <T>(path: string, headers?: Record<string, string>) =>
    request<T>(path, { method: 'DELETE', headers }),
};

export type MenuItem = {
  id: string;
  tenantId: string;
  categoryId: string;
  branchId?: string;
  sku?: string;
  name: string;
  description?: string;
  price: number;
  taxRate: number;
  prepTimeMinutes?: number;
  imageUrl?: string;
  isAvailable: boolean;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  category?: {
    id: string;
    name: string;
    description?: string;
    displayOrder: number;
    status: string;
  };
  branch?: {
    id: string;
    name: string;
    code: string;
  };
  optionGroups?: {
    id: string;
    menuItemId: string;
    name: string;
    minSelect: number;
    maxSelect: number;
    isRequired: boolean;
    options: {
      id: string;
      optionGroupId: string;
      name: string;
      additionalPrice: number;
      isAvailable: boolean;
    }[];
  }[];
};

export type MenuCategory = {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  displayOrder: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
};

export type CartItem = {
  id: string;
  menuItemId: string;
  menuItemName: string;
  menuItemImageUrl?: string;
  quantity: number;
  unitPrice: number;
  selectedOptions: {
    optionGroupId: string;
    optionId: string;
    optionName: string;
    additionalPrice: number;
  }[];
  notes?: string;
  lineTotal: number;
};

export type Cart = {
  sessionId: string;
  tenantId: string;
  branchId?: string;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  estimatedTax: number;
  total: number;
  expiresAt: string;
};

export type Order = {
  id: string;
  tenantId: string;
  branchId: string;
  userId?: string;
  qrCodeId?: string;
  orderNumber: string;
  type: string;
  status: string;
  paymentStatus: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  notes?: string;
  tableNumber?: string;
  deliveryAddress?: unknown;
  stripePaymentIntentId?: string;
  estimatedReadyAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  items: {
    id: string;
    menuItemId: string;
    menuItemName: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
    selectedOptions: unknown;
    notes?: string;
    subtotal: number;
    createdAt: string;
  }[];
  statusHistory?: {
    id: string;
    orderId: string;
    status: string;
    note?: string;
    changedBy?: string;
    createdAt: string;
  }[];
  branch?: {
    id: string;
    name: string;
    code: string;
  };
};

export type PaginatedResponse<T> = {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

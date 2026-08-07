const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${path}`;
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') || localStorage.getItem('accessToken') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-tenant-id': 'demo-gourmet',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: response.statusText }));
    const message = errorData.error?.message || errorData.message || (typeof errorData.error === 'string' ? errorData.error : undefined);
    throw new Error(message || `HTTP ${response.status}`);
  }

  return response.json();
}

export function unwrapApiResponse<T>(payload: T | { data: T; meta?: unknown } | undefined): T | undefined {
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

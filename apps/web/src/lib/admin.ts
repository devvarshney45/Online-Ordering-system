/**
 * Shared helpers for the Merchant Admin Portal.
 *
 * All functions here are pure and framework-agnostic so they can be unit
 * tested without a browser or React rendering context.
 */

export const DEFAULT_TENANT_ID = 'demo-gourmet';

/**
 * Admin-facing order status transitions.
 * PREPARING and READY are exclusively controlled by Kitchen Staff via the KDS.
 * Admin can: confirm orders, cancel early-stage orders, dispatch delivery (once READY),
 * and mark delivered/completed.
 */
export const ORDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  // Admin confirms the order; Kitchen staff then moves it to PREPARING
  CONFIRMED: ['CANCELLED'],
  // Kitchen staff controls PREPARING → READY; admin can only cancel in emergency
  PREPARING: ['CANCELLED'],
  // Once kitchen marks READY, admin dispatches delivery or marks pickup complete
  READY: ['OUT_FOR_DELIVERY', 'COMPLETED'],
  // Admin/driver marks delivered (requires OTP for DELIVERY type orders)
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: ['COMPLETED', 'REFUNDED'],
  COMPLETED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: [],
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  READY: 'Ready',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

export const ORDER_STATUS_TONES: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PREPARING: 'bg-orange-100 text-orange-800',
  READY: 'bg-emerald-100 text-emerald-800',
  OUT_FOR_DELIVERY: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-teal-100 text-teal-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-slate-100 text-slate-800',
};

export const ORDER_TYPE_LABELS: Record<string, string> = {
  DINE_IN: 'Dine-in',
  TAKEAWAY: 'Takeaway',
  DELIVERY: 'Delivery',
};

export const ORDER_STATUS_OPTIONS = Object.keys(ORDER_STATUS_TRANSITIONS);
export const ORDER_TYPE_OPTIONS = Object.keys(ORDER_TYPE_LABELS);

export function getNextOrderStatuses(status?: string | null): string[] {
  return ORDER_STATUS_TRANSITIONS[status || ''] || [];
}

export function canUpdateOrderStatus(status?: string | null): boolean {
  return getNextOrderStatuses(status).length > 0;
}

export function canCancelOrder(status?: string | null): boolean {
  return status === 'PENDING' || status === 'CONFIRMED' || status === 'PREPARING';
}

export function getOrderStatusLabel(status?: string | null): string {
  if (!status) return 'Unknown';
  if (ORDER_STATUS_LABELS[status]) return ORDER_STATUS_LABELS[status];
  return humanizeLabel(status);
}

function humanizeLabel(value: string): string {
  const normalized = value.replace(/_/g, ' ').toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function getOrderStatusTone(status?: string | null): string {
  if (!status) return 'bg-slate-100 text-slate-800';
  return ORDER_STATUS_TONES[status] || 'bg-slate-100 text-slate-800';
}

export function getOrderTypeLabel(type?: string | null): string {
  if (!type) return '—';
  if (ORDER_TYPE_LABELS[type]) return ORDER_TYPE_LABELS[type];
  return humanizeLabel(type);
}

export function getAdminTenantId(userTenantId?: string | null): string {
  return userTenantId || DEFAULT_TENANT_ID;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
}

export function formatCurrency(amount: number | string | undefined | null): string {
  const value = toNumber(amount);
  return `$${value.toFixed(2)}`;
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  return isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

export interface AdminOrderItem {
  menuItemName?: string;
  menuItemId?: string;
  quantity?: number;
  unitPrice?: number | string;
  subtotal?: number | string;
  notes?: string;
}

export interface AdminOrderStatusHistory {
  id?: string;
  status?: string;
  note?: string;
  createdAt?: string;
}

export interface AdminOrder {
  id?: string;
  tenantId?: string;
  orderNumber?: string;
  status?: string;
  type?: string;
  paymentStatus?: string;
  subtotal?: number | string;
  taxAmount?: number | string;
  discountAmount?: number | string;
  totalAmount?: number | string;
  createdAt?: string;
  scheduledAt?: string;
  tableNumber?: string;
  notes?: string;
  branch?: { id?: string; name?: string; code?: string };
  user?: { id?: string; email?: string; firstName?: string; lastName?: string };
  items?: AdminOrderItem[];
  statusHistory?: AdminOrderStatusHistory[];
}

export interface AdminOrderListResponse {
  data: AdminOrder[];
  total: number;
  page: number;
  limit: number;
}

/**
 * Normalizes list-style API responses. Some endpoints return a bare array
 * (e.g. GET /menu/categories) while others wrap results in `{ data: [] }`
 * (e.g. GET /menu/items).
 */
export function unwrapList<T>(body: unknown): T[] {
  if (Array.isArray(body)) return body as T[];
  if (body && typeof body === 'object') {
    const data = (body as Record<string, unknown>).data;
    if (Array.isArray(data)) return data as T[];
  }
  return [];
}

/**
 * Normalizes single-object API responses. Some endpoints return a bare object
 * (e.g. GET /tenants/:slug) while others wrap it in `{ data: {...} }`.
 */
export function unwrapRecord<T>(body: unknown): T | null {
  if (!body || typeof body !== 'object') return null;
  const obj = body as Record<string, unknown>;
  if (obj.data !== undefined && obj.data !== null && typeof obj.data === 'object') {
    return obj.data as T;
  }
  return obj as T;
}

export interface AnalyticsDay {
  date: string;
  label: string;
  count: number;
  revenue: number;
}

export interface TopSellingItem {
  name: string;
  quantity: number;
  revenue: number;
}

export interface AnalyticsSummary {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  pendingOrders: number;
  byStatus: Record<string, number>;
  byDay: AnalyticsDay[];
  topItems: TopSellingItem[];
}

function toNumber(value: number | string | undefined | null): number {
  const n = Number(value ?? 0);
  return isNaN(n) ? 0 : n;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Computes merchant analytics from a flat list of orders.
 * `serverTotal` is the authoritative total from the API when pagination
 * truncates the result set.
 */
export function aggregateAnalytics(orders: AdminOrder[], serverTotal?: number): AnalyticsSummary {
  const list = Array.isArray(orders) ? orders : [];

  const totalRevenue = list.reduce((sum, order) => sum + toNumber(order.totalAmount), 0);
  const totalOrders =
    typeof serverTotal === 'number' && serverTotal > 0 && serverTotal >= list.length
      ? serverTotal
      : list.length;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const pendingOrders = list.filter((order) => order.status === 'PENDING').length;

  const byStatus: Record<string, number> = {};
  for (const order of list) {
    const key = order.status || 'UNKNOWN';
    byStatus[key] = (byStatus[key] || 0) + 1;
  }

  const byDay: AnalyticsDay[] = [];
  const today = startOfDay(new Date());
  const dayMap = new Map<string, { count: number; revenue: number }>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dayMap.set(localDateKey(d), { count: 0, revenue: 0 });
  }
  for (const order of list) {
    if (!order.createdAt) continue;
    const d = new Date(order.createdAt);
    if (isNaN(d.getTime())) continue;
    const key = localDateKey(d);
    const entry = dayMap.get(key);
    if (entry) {
      entry.count += 1;
      entry.revenue += toNumber(order.totalAmount);
    }
  }
  for (const [date, entry] of dayMap) {
    const label = new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
    byDay.push({ date, label, count: entry.count, revenue: Math.round(entry.revenue * 100) / 100 });
  }

  const itemMap = new Map<string, TopSellingItem>();
  for (const order of list) {
    for (const item of order.items || []) {
      const name = item.menuItemName || 'Unknown item';
      const quantity = toNumber(item.quantity);
      const revenue = toNumber(item.subtotal);
      const existing = itemMap.get(name);
      if (existing) {
        existing.quantity += quantity;
        existing.revenue += revenue;
      } else {
        itemMap.set(name, { name, quantity, revenue });
      }
    }
  }
  const topItems = [...itemMap.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);

  return {
    totalOrders,
    totalRevenue,
    averageOrderValue,
    pendingOrders,
    byStatus,
    byDay,
    topItems,
  };
}

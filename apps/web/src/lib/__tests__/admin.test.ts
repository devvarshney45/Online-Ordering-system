import {
  aggregateAnalytics,
  canCancelOrder,
  canUpdateOrderStatus,
  formatCurrency,
  formatDateTime,
  getErrorMessage,
  getNextOrderStatuses,
  getOrderStatusLabel,
  getOrderStatusTone,
  getOrderTypeLabel,
  unwrapList,
  unwrapRecord,
  type AdminOrder,
} from '@/lib/admin';

describe('getNextOrderStatuses', () => {
  it('returns valid forward transitions for each status', () => {
    expect(getNextOrderStatuses('PENDING')).toEqual(['CONFIRMED', 'CANCELLED']);
    expect(getNextOrderStatuses('CONFIRMED')).toEqual(['PREPARING', 'CANCELLED']);
    expect(getNextOrderStatuses('PREPARING')).toEqual(['READY', 'CANCELLED']);
    expect(getNextOrderStatuses('READY')).toEqual(['OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED']);
    expect(getNextOrderStatuses('OUT_FOR_DELIVERY')).toEqual(['DELIVERED']);
    expect(getNextOrderStatuses('DELIVERED')).toEqual(['COMPLETED', 'REFUNDED']);
    expect(getNextOrderStatuses('COMPLETED')).toEqual(['REFUNDED']);
  });

  it('returns an empty list for terminal and unknown statuses', () => {
    expect(getNextOrderStatuses('CANCELLED')).toEqual([]);
    expect(getNextOrderStatuses('REFUNDED')).toEqual([]);
    expect(getNextOrderStatuses(undefined)).toEqual([]);
    expect(getNextOrderStatuses('MADE_UP')).toEqual([]);
  });
});

describe('canUpdateOrderStatus / canCancelOrder', () => {
  it('guards mutable statuses', () => {
    expect(canUpdateOrderStatus('PENDING')).toBe(true);
    expect(canUpdateOrderStatus('COMPLETED')).toBe(true);
    expect(canUpdateOrderStatus('CANCELLED')).toBe(false);
    expect(canUpdateOrderStatus('REFUNDED')).toBe(false);
    expect(canCancelOrder('PENDING')).toBe(true);
    expect(canCancelOrder('CONFIRMED')).toBe(true);
    expect(canCancelOrder('READY')).toBe(false);
    expect(canCancelOrder('CANCELLED')).toBe(false);
  });
});

describe('formatting helpers', () => {
  it('formats currency', () => {
    expect(formatCurrency(12.5)).toBe('$12.50');
    expect(formatCurrency('14.99')).toBe('$14.99');
    expect(formatCurrency(null)).toBe('$0.00');
    expect(formatCurrency(undefined)).toBe('$0.00');
  });

  it('formats dates and falls back gracefully', () => {
    expect(formatDateTime('2026-08-06T10:00:00.000Z')).not.toBe('—');
    expect(formatDateTime(null)).toBe('—');
    expect(formatDateTime('not-a-date')).toBe('—');
  });

  it('labels statuses and types', () => {
    expect(getOrderStatusLabel('OUT_FOR_DELIVERY')).toBe('Out for delivery');
    expect(getOrderStatusLabel('PENDING')).toBe('Pending');
    expect(getOrderStatusLabel('UNKNOWN_STATUS')).toBe('Unknown status');
    expect(getOrderStatusLabel(undefined)).toBe('Unknown');
    expect(getOrderTypeLabel('DINE_IN')).toBe('Dine-in');
    expect(getOrderTypeLabel('DELIVERY')).toBe('Delivery');
    expect(getOrderTypeLabel(undefined)).toBe('—');
  });

  it('returns tailwind tone classes', () => {
    expect(getOrderStatusTone('PENDING')).toContain('bg-yellow-100');
    expect(getOrderStatusTone('CANCELLED')).toContain('bg-red-100');
    expect(getOrderStatusTone('MADE_UP')).toBe('bg-slate-100 text-slate-800');
  });

  it('extracts readable error messages', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('boom');
    expect(getErrorMessage('raw')).toBe('Something went wrong. Please try again.');
  });
});

describe('response unwrapping', () => {
  it('normalizes bare arrays and wrapped arrays', () => {
    expect(unwrapList([{ id: 1 }])).toEqual([{ id: 1 }]);
    expect(unwrapList({ data: [{ id: 1 }] })).toEqual([{ id: 1 }]);
    expect(unwrapList({ data: undefined })).toEqual([]);
    expect(unwrapList(null)).toEqual([]);
  });

  it('normalizes bare objects and wrapped objects', () => {
    expect(unwrapRecord({ id: 'tnt', name: 'X' })).toEqual({ id: 'tnt', name: 'X' });
    expect(unwrapRecord({ data: { id: 'tnt' } })).toEqual({ id: 'tnt' });
    expect(unwrapRecord(null)).toBeNull();
  });
});

describe('aggregateAnalytics', () => {
  const baseOrders: AdminOrder[] = [
    {
      id: '1',
      orderNumber: 'ORD-1',
      status: 'PENDING',
      type: 'DELIVERY',
      totalAmount: 40,
      subtotal: 35,
      createdAt: new Date().toISOString(),
      items: [
        { menuItemName: 'Burger', quantity: 2, subtotal: 20 },
        { menuItemName: 'Fries', quantity: 1, subtotal: 15 },
      ],
    },
    {
      id: '2',
      orderNumber: 'ORD-2',
      status: 'COMPLETED',
      type: 'TAKEAWAY',
      totalAmount: 10,
      subtotal: 10,
      createdAt: new Date().toISOString(),
      items: [{ menuItemName: 'Fries', quantity: 1, subtotal: 10 }],
    },
  ];

  it('computes headline metrics', () => {
    const summary = aggregateAnalytics(baseOrders);
    expect(summary.totalRevenue).toBe(50);
    expect(summary.totalOrders).toBe(2);
    expect(summary.averageOrderValue).toBe(25);
    expect(summary.pendingOrders).toBe(1);
  });

  it('uses the server total when it exceeds the returned page size', () => {
    const summary = aggregateAnalytics(baseOrders, 100);
    expect(summary.totalOrders).toBe(100);
    expect(summary.averageOrderValue).toBeCloseTo(0.5);
  });

  it('breaks down orders by status', () => {
    const summary = aggregateAnalytics(baseOrders);
    expect(summary.byStatus).toEqual({ PENDING: 1, COMPLETED: 1 });
  });

  it('computes a 7-day window and aggregates items by name', () => {
    const summary = aggregateAnalytics(baseOrders);
    expect(summary.byDay).toHaveLength(7);
    expect(summary.byDay[6].count).toBe(2);

    expect(summary.topItems[0]).toMatchObject({ name: 'Burger', quantity: 2, revenue: 20 });
    expect(summary.topItems[1]).toMatchObject({ name: 'Fries', quantity: 2, revenue: 25 });
  });

  it('tolerates malformed input', () => {
    const summary = aggregateAnalytics([{ totalAmount: 'oops' }] as AdminOrder[]);
    expect(summary.totalRevenue).toBe(0);
    expect(summary.totalOrders).toBe(1);
    expect(summary.byDay).toHaveLength(7);
  });
});

'use client';

import { useEffect, useRef } from 'react';
import { useToast } from '@/components/ui/toast';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';
import { useAuthStore } from '@/store/useAuthStore';

const STATUS_MESSAGES: Record<string, { title: string; description: string }> = {
  CONFIRMED: {
    title: '✅ Order Confirmed!',
    description: 'The kitchen has accepted your order.',
  },
  PREPARING: {
    title: '👨‍🍳 Being Prepared',
    description: 'Your order is now being cooked.',
  },
  READY: {
    title: '🛍️ Order Ready!',
    description: 'Your order is ready for pickup / delivery.',
  },
  OUT_FOR_DELIVERY: {
    title: '🚗 On the Way!',
    description: 'Your order is out for delivery.',
  },
  DELIVERED: {
    title: '🎉 Delivered!',
    description: 'Your order has been delivered. Enjoy your meal!',
  },
  CANCELLED: {
    title: '❌ Order Cancelled',
    description: 'Your order has been cancelled.',
  },
};

/**
 * Listens to real-time order status events via WebSocket and shows toast notifications.
 * Should be mounted once in the storefront layout.
 */
export function RealtimeOrderNotifier() {
  const { addToast } = useToast();
  const { user } = useAuthStore();
  const tenantId = 'demo-gourmet';
  const lastNotifiedRef = useRef<Set<string>>(new Set());

  useRealtimeOrders(
    tenantId,
    undefined,
    (payload: unknown) => {
      const data = payload as { orderId: string; newStatus?: string; status?: string; orderNumber?: string };
      const status = data.newStatus || data.status;
      if (!status) return;

      // Deduplicate notifications — don't show same status change twice
      const key = `${data.orderId}-${status}`;
      if (lastNotifiedRef.current.has(key)) return;
      lastNotifiedRef.current.add(key);

      const message = STATUS_MESSAGES[status];
      if (message) {
        addToast({
          title: message.title,
          description: `${data.orderNumber ? `#${data.orderNumber} — ` : ''}${message.description}`,
          variant: status === 'CANCELLED' ? 'destructive' : status === 'DELIVERED' ? 'success' : 'default',
        });
      }
    },
  );

  // Clean up dedup set periodically
  useEffect(() => {
    const timer = setInterval(() => {
      lastNotifiedRef.current.clear();
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  return null;
}

'use client';

import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api(?:\/v1)?\/?$/, '').replace(/\/$/, '')
  : 'http://localhost:3002';
const SOCKET_NAMESPACE = `${SOCKET_URL}/kitchen`;

let socket: Socket | null = null;

export function useRealtimeOrders(
  tenantId: string | undefined,
  onOrderCreated?: (order: unknown) => void,
  onOrderStatusChanged?: (payload: unknown) => void,
) {
  const onOrderCreatedRef = useRef(onOrderCreated);
  const onOrderStatusChangedRef = useRef(onOrderStatusChanged);

  useEffect(() => {
    onOrderCreatedRef.current = onOrderCreated;
    onOrderStatusChangedRef.current = onOrderStatusChanged;
  }, [onOrderCreated, onOrderStatusChanged]);

  useEffect(() => {
    if (!tenantId || typeof window === 'undefined') return;

    if (!socket) {
      socket = io(SOCKET_NAMESPACE, {
        path: '/socket.io',
        transports: ['websocket', 'polling'],
      });
    }

    const currentSocket = socket;
    if (!currentSocket) return;

    const handleConnect = () => {
      currentSocket.emit('join_branch', { tenantId, branchId: 'all' });
    };

    const handleOrderCreated = (payload: unknown) => {
      if (onOrderCreatedRef.current) {
        onOrderCreatedRef.current(payload);
      }
    };

    const handleOrderStatusChanged = (payload: unknown) => {
      if (onOrderStatusChangedRef.current) {
        onOrderStatusChangedRef.current(payload);
      }
    };

    currentSocket.on('connect', handleConnect);
    currentSocket.on('order_created', handleOrderCreated);
    currentSocket.on('order_status_changed', handleOrderStatusChanged);

    return () => {
      currentSocket.off('connect', handleConnect);
      currentSocket.off('order_created', handleOrderCreated);
      currentSocket.off('order_status_changed', handleOrderStatusChanged);
    };
  }, [tenantId]);
}

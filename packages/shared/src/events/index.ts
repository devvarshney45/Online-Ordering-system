export enum DomainEventType {
  ORDER_CREATED = 'order.created',
  ORDER_STATUS_UPDATED = 'order.status_updated',
  PAYMENT_PROCESSED = 'payment.processed',
  PAYMENT_FAILED = 'payment.failed',
  KITCHEN_ORDER_QUEUED = 'kitchen.order_queued',
  DELIVERY_ASSIGNED = 'delivery.assigned',
  NOTIFICATION_TRIGGERED = 'notification.triggered',
}

export interface IDomainEvent<T = Record<string, unknown>> {
  eventId: string;
  eventType: DomainEventType;
  tenantId: string;
  aggregateId: string;
  timestamp: string;
  payload: T;
}

export interface OrderCreatedPayload {
  orderId: string;
  orderNumber: string;
  customerId: string;
  totalAmount: number;
}

export interface PaymentProcessedPayload {
  paymentId: string;
  orderId: string;
  amount: number;
  transactionId: string;
}

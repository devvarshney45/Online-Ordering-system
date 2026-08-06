import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Queue, Worker, Job } from 'bullmq';

/**
 * Notification job types processed by BullMQ worker
 */
export enum NotificationType {
  ORDER_CREATED = 'order.created',
  ORDER_STATUS_CHANGED = 'order.status.changed',
  ORDER_CANCELLED = 'order.cancelled',
  PAYMENT_SUCCEEDED = 'order.payment.succeeded',
  PAYMENT_FAILED = 'order.payment.failed',
  DELIVERY_ASSIGNED = 'order.delivery.assigned',
  ORDER_DELIVERED = 'order.delivered',
}

export interface NotificationPayload {
  type: NotificationType;
  tenantId: string;
  orderId: string;
  data: Record<string, unknown>;
  createdAt: string;
}

@Injectable()
export class NotificationsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NotificationsService.name);
  private queue!: Queue;
  private worker!: Worker;

  private readonly QUEUE_NAME = 'notifications';

  onModuleInit() {
    const redisHost = process.env.REDIS_HOST || 'localhost';
    const redisPort = parseInt(process.env.REDIS_PORT || '6379', 10);

    const connection = {
      host: redisHost,
      port: redisPort,
      lazyConnect: true,
      maxRetriesPerRequest: null,
    };

    this.queue = new Queue(this.QUEUE_NAME, { connection });

    this.worker = new Worker(
      this.QUEUE_NAME,
      async (job: Job<NotificationPayload>) => {
        await this.processNotification(job);
      },
      { connection, autorun: false },
    );

    this.worker.on('completed', (job) => {
      this.logger.log(`Notification job ${job.id} completed successfully`);
    });

    this.worker.on('failed', (job, err) => {
      this.logger.error(`Notification job ${job?.id} failed: ${err.message}`);
    });

    // Attempt to start worker (non-blocking if Redis is unavailable)
    this.worker.run().catch((err: Error) => {
      this.logger.warn(
        `BullMQ worker could not start: ${err.message}. Notifications will be queued but not processed.`,
      );
    });

    this.logger.log('NotificationsService initialized with BullMQ queue');
  }

  async onModuleDestroy() {
    if (this.worker) {
      await this.worker.close();
    }
    if (this.queue) {
      await this.queue.close();
    }
  }

  /**
   * Process a notification job — in production this would send emails, push notifications, SMS, etc.
   * Currently logs structured notification data for development.
   */
  private async processNotification(job: Job<NotificationPayload>): Promise<void> {
    const { type, tenantId, orderId, data } = job.data;

    this.logger.log(`Processing notification: type=${type}, tenant=${tenantId}, order=${orderId}`);

    switch (type) {
      case NotificationType.ORDER_CREATED:
        this.logger.log(
          `📧 [MOCK] New order notification sent for order ${orderId} (tenant: ${tenantId})`,
        );
        break;

      case NotificationType.ORDER_STATUS_CHANGED:
        this.logger.log(
          `📧 [MOCK] Order status changed to ${data['newStatus']} for order ${orderId}`,
        );
        break;

      case NotificationType.PAYMENT_SUCCEEDED:
        this.logger.log(`💳 [MOCK] Payment confirmation sent for order ${orderId}`);
        break;

      case NotificationType.PAYMENT_FAILED:
        this.logger.warn(`⚠️ [MOCK] Payment failure notification sent for order ${orderId}`);
        break;

      case NotificationType.DELIVERY_ASSIGNED:
        this.logger.log(
          `🚗 [MOCK] Delivery assignment notification sent for order ${orderId}, driver: ${data['driverId']}`,
        );
        break;

      case NotificationType.ORDER_DELIVERED:
        this.logger.log(`✅ [MOCK] Delivery completion notification sent for order ${orderId}`);
        break;

      case NotificationType.ORDER_CANCELLED:
        this.logger.log(`❌ [MOCK] Cancellation notification sent for order ${orderId}`);
        break;

      default:
        this.logger.warn(`Unhandled notification type: ${type}`);
    }
  }

  /**
   * Enqueue a notification job to BullMQ
   */
  private async enqueue(
    type: NotificationType,
    tenantId: string,
    orderId: string,
    data: Record<string, unknown> = {},
  ): Promise<void> {
    try {
      await this.queue.add(type, {
        type,
        tenantId,
        orderId,
        data,
        createdAt: new Date().toISOString(),
      });
      this.logger.log(`Enqueued notification: ${type} for order ${orderId}`);
    } catch (err) {
      this.logger.warn(
        `Failed to enqueue notification ${type} for order ${orderId}: ${(err as Error).message}. ` +
          'Redis may not be available.',
      );
    }
  }

  // ──── Domain Event Handlers ────

  @OnEvent('order.created')
  async handleOrderCreated(payload: { tenantId: string; orderId: string; orderNumber: string }) {
    await this.enqueue(NotificationType.ORDER_CREATED, payload.tenantId, payload.orderId, {
      orderNumber: payload.orderNumber,
    });
  }

  @OnEvent('order.status.changed')
  async handleOrderStatusChanged(payload: {
    tenantId: string;
    orderId: string;
    previousStatus: string;
    newStatus: string;
  }) {
    await this.enqueue(NotificationType.ORDER_STATUS_CHANGED, payload.tenantId, payload.orderId, {
      previousStatus: payload.previousStatus,
      newStatus: payload.newStatus,
    });
  }

  @OnEvent('order.cancelled')
  async handleOrderCancelled(payload: { tenantId: string; orderId: string }) {
    await this.enqueue(NotificationType.ORDER_CANCELLED, payload.tenantId, payload.orderId);
  }

  @OnEvent('order.payment.succeeded')
  async handlePaymentSucceeded(payload: {
    tenantId: string;
    orderId: string;
    paymentIntentId: string;
    totalAmount: number;
  }) {
    await this.enqueue(NotificationType.PAYMENT_SUCCEEDED, payload.tenantId, payload.orderId, {
      paymentIntentId: payload.paymentIntentId,
      totalAmount: payload.totalAmount,
    });
  }

  @OnEvent('order.payment.failed')
  async handlePaymentFailed(payload: {
    tenantId: string;
    orderId: string;
    paymentIntentId: string;
  }) {
    await this.enqueue(NotificationType.PAYMENT_FAILED, payload.tenantId, payload.orderId, {
      paymentIntentId: payload.paymentIntentId,
    });
  }

  @OnEvent('order.delivery.assigned')
  async handleDeliveryAssigned(payload: {
    tenantId: string;
    orderId: string;
    driverId: string;
    otp: string;
  }) {
    await this.enqueue(NotificationType.DELIVERY_ASSIGNED, payload.tenantId, payload.orderId, {
      driverId: payload.driverId,
      otp: payload.otp,
    });
  }

  @OnEvent('order.delivered')
  async handleOrderDelivered(payload: { tenantId: string; orderId: string; driverId: string }) {
    await this.enqueue(NotificationType.ORDER_DELIVERED, payload.tenantId, payload.orderId, {
      driverId: payload.driverId,
    });
  }
}

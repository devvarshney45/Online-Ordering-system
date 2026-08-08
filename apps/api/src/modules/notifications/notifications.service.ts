import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Queue, Worker, Job } from 'bullmq';
import { PrismaService } from '../../common/prisma.service';
import { EmailService, OrderEmailData } from './email.service';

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

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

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

    this.worker.run().catch((err: Error) => {
      this.logger.warn(
        `BullMQ worker could not start: ${err.message}. Notifications will be queued or fall back to direct processing.`,
      );
    });

    this.logger.log('NotificationsService initialized with BullMQ queue & Email integration');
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
   * Process a notification job and send actual transactional emails.
   */
  private async processNotification(job: Job<NotificationPayload>): Promise<void> {
    const { type, tenantId, orderId, data } = job.data;

    this.logger.log(`Processing notification: type=${type}, tenant=${tenantId}, order=${orderId}`);

    // Fetch order details for email notification
    let order: any = null;
    try {
      order = await this.prisma.order.findUnique({
        where: { id: orderId },
        include: {
          user: true,
          tenant: true,
          items: true,
        },
      });
    } catch (err) {
      this.logger.warn(`Could not fetch order ${orderId} details: ${(err as Error).message}`);
    }

    const emailTo =
      order?.user?.email || (data['email'] as string) || 'customer@example.com';
    const customerName =
      order?.user?.firstName ||
      (data['customerName'] as string) ||
      'Valued Customer';
    const tenantName = order?.tenant?.name || 'Gourmet Restaurant';
    const orderNumber = order?.orderNumber || (data['orderNumber'] as string) || orderId.slice(0, 8);
    const totalAmount = order ? Number(order.totalAmount) : (data['totalAmount'] as number);

    const formatDeliveryAddress = (address?: unknown) => {
      if (!address) return undefined;
      if (typeof address === 'string') return address;
      if (typeof address === 'object' && address !== null) {
        try {
          const addr = address as Record<string, unknown>;
          const parts = [addr.street, addr.city, addr.postalCode, addr.instructions]
            .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
            .map((part) => part.trim());
          return parts.join(', ');
        } catch {
          return JSON.stringify(address);
        }
      }
      return String(address);
    };

    const emailData: OrderEmailData = {
      to: emailTo,
      customerName,
      tenantName,
      orderId,
      orderNumber,
      totalAmount,
      deliveryAddress:
        formatDeliveryAddress(order?.deliveryAddress) || (data['deliveryAddress'] as string),
      items: order?.items?.map((i: any) => ({
        name: i.name || 'Menu Item',
        quantity: i.quantity,
        price: Number(i.unitPrice),
      })),
    };

    switch (type) {
      case NotificationType.ORDER_CREATED:
        await this.emailService.sendOrderConfirmation(emailData);
        break;

      case NotificationType.ORDER_STATUS_CHANGED:
        emailData.newStatus = data['newStatus'] as string;
        await this.emailService.sendStatusUpdate(emailData);
        break;

      case NotificationType.DELIVERY_ASSIGNED:
        emailData.otp = data['otp'] as string;
        if (data['driverId']) {
          try {
            const driver = await this.prisma.user.findUnique({
              where: { id: data['driverId'] as string },
            });
            if (driver) {
              emailData.driverName = `${driver.firstName} ${driver.lastName}`;
            }
          } catch (err) {
            this.logger.warn(`Could not resolve driver name for delivery email: ${(err as Error).message}`);
          }
        }
        await this.emailService.sendDeliveryOtp(emailData);
        break;

      case NotificationType.ORDER_DELIVERED:
        await this.emailService.sendDeliveryComplete(emailData);
        break;

      case NotificationType.ORDER_CANCELLED:
        await this.emailService.sendCancellation(emailData);
        break;

      case NotificationType.PAYMENT_SUCCEEDED:
        this.logger.log(`💳 Payment confirmation handled for order ${orderNumber}`);
        break;

      case NotificationType.PAYMENT_FAILED:
        this.logger.warn(`⚠️ Payment failure alert for order ${orderNumber}`);
        break;

      default:
        this.logger.warn(`Unhandled notification type: ${type}`);
    }
  }

  /**
   * Enqueue a notification job to BullMQ, with direct processing fallback if Redis queue fails
   */
  private async enqueue(
    type: NotificationType,
    tenantId: string,
    orderId: string,
    data: Record<string, unknown> = {},
  ): Promise<void> {
    const payload: NotificationPayload = {
      type,
      tenantId,
      orderId,
      data,
      createdAt: new Date().toISOString(),
    };

    try {
      await this.queue.add(type, payload);
      this.logger.log(`Enqueued notification: ${type} for order ${orderId}`);
    } catch (err) {
      this.logger.warn(
        `Failed to enqueue notification ${type} for order ${orderId} via Redis (${(err as Error).message}). Processing directly...`,
      );
      // Fallback to direct async execution if Redis is unavailable
      setImmediate(() => {
        this.processNotification({ data: payload } as Job<NotificationPayload>).catch(
          (procErr) => {
            this.logger.error(`Direct notification processing failed: ${procErr.message}`);
          },
        );
      });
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

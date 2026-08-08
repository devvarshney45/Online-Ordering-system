import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { EmailService } from './email.service';
export declare enum NotificationType {
    ORDER_CREATED = "order.created",
    ORDER_STATUS_CHANGED = "order.status.changed",
    ORDER_CANCELLED = "order.cancelled",
    PAYMENT_SUCCEEDED = "order.payment.succeeded",
    PAYMENT_FAILED = "order.payment.failed",
    DELIVERY_ASSIGNED = "order.delivery.assigned",
    ORDER_DELIVERED = "order.delivered"
}
export interface NotificationPayload {
    type: NotificationType;
    tenantId: string;
    orderId: string;
    data: Record<string, unknown>;
    createdAt: string;
}
export declare class NotificationsService implements OnModuleInit, OnModuleDestroy {
    private readonly prisma;
    private readonly emailService;
    private readonly logger;
    private queue;
    private worker;
    private readonly QUEUE_NAME;
    constructor(prisma: PrismaService, emailService: EmailService);
    onModuleInit(): void;
    onModuleDestroy(): Promise<void>;
    private processNotification;
    private enqueue;
    handleOrderCreated(payload: {
        tenantId: string;
        orderId: string;
        orderNumber: string;
    }): Promise<void>;
    handleOrderStatusChanged(payload: {
        tenantId: string;
        orderId: string;
        previousStatus: string;
        newStatus: string;
    }): Promise<void>;
    handleOrderCancelled(payload: {
        tenantId: string;
        orderId: string;
    }): Promise<void>;
    handlePaymentSucceeded(payload: {
        tenantId: string;
        orderId: string;
        paymentIntentId: string;
        totalAmount: number;
    }): Promise<void>;
    handlePaymentFailed(payload: {
        tenantId: string;
        orderId: string;
        paymentIntentId: string;
    }): Promise<void>;
    handleDeliveryAssigned(payload: {
        tenantId: string;
        orderId: string;
        driverId: string;
        otp: string;
    }): Promise<void>;
    handleOrderDelivered(payload: {
        tenantId: string;
        orderId: string;
        driverId: string;
    }): Promise<void>;
}

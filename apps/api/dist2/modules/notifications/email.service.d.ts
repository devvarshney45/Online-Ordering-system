import { OnModuleInit } from '@nestjs/common';
export interface OrderEmailData {
    to: string;
    customerName: string;
    orderId: string;
    orderNumber: string;
    tenantName: string;
    otp?: string;
    deliveryAddress?: string;
    driverName?: string;
    newStatus?: string;
    totalAmount?: number;
    items?: Array<{
        name: string;
        quantity: number;
        price: number;
    }>;
}
export declare class EmailService implements OnModuleInit {
    private readonly logger;
    private transporter;
    private previewAccount?;
    private fromAddress;
    onModuleInit(): Promise<void>;
    private initTransporter;
    private send;
    sendOrderConfirmation(data: OrderEmailData): Promise<void>;
    sendStatusUpdate(data: OrderEmailData): Promise<void>;
    sendDeliveryOtp(data: OrderEmailData): Promise<void>;
    sendDeliveryComplete(data: OrderEmailData): Promise<void>;
    sendCancellation(data: OrderEmailData): Promise<void>;
}

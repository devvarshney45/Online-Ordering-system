import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../common/prisma.service';
import { CreatePaymentIntentDto, ConfirmPaymentDto, PaymentResponseDto, StripeWebhookDto } from './dto/payments.dto';
import { OrderStatus, PaymentStatus } from '@prisma/client';
export declare class PaymentsService {
    private readonly prisma;
    private readonly configService;
    private readonly eventEmitter;
    private readonly logger;
    private readonly isMock;
    constructor(prisma: PrismaService, configService: ConfigService, eventEmitter: EventEmitter2);
    createPaymentIntent(tenantId: string, dto: CreatePaymentIntentDto): Promise<PaymentResponseDto>;
    confirmPayment(tenantId: string, dto: ConfirmPaymentDto): Promise<{
        orderId: string;
        status: OrderStatus;
        paymentStatus: PaymentStatus;
    }>;
    handleWebhook(event: StripeWebhookDto): Promise<{
        received: boolean;
        processed: boolean;
    }>;
    getOrderPaymentStatus(tenantId: string, orderId: string): Promise<{
        orderId: string;
        paymentStatus: PaymentStatus;
        stripePaymentIntentId: string | null;
    }>;
}

import { PaymentsService } from './payments.service';
import { CreatePaymentIntentDto, ConfirmPaymentDto, PaymentResponseDto, StripeWebhookDto } from './dto/payments.dto';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    createPaymentIntent(tenantId: string, dto: CreatePaymentIntentDto): Promise<PaymentResponseDto>;
    confirmPayment(tenantId: string, dto: ConfirmPaymentDto): Promise<{
        orderId: string;
        status: import(".prisma/client").OrderStatus;
        paymentStatus: import(".prisma/client").PaymentStatus;
    }>;
    handleWebhook(body: StripeWebhookDto): Promise<{
        received: boolean;
        processed: boolean;
    }>;
    getOrderPaymentStatus(tenantId: string, orderId: string): Promise<{
        orderId: string;
        paymentStatus: import(".prisma/client").PaymentStatus;
        stripePaymentIntentId: string | null;
    }>;
}

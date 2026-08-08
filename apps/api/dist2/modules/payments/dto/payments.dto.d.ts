export declare class CreatePaymentIntentDto {
    orderId: string;
    currency?: string;
}
export declare class ConfirmPaymentDto {
    paymentIntentId: string;
    orderId: string;
}
export declare class StripeWebhookDto {
    type: string;
    data: {
        object: {
            id: string;
            amount: number;
            currency: string;
            status: string;
            metadata?: Record<string, string>;
        };
    };
}
export declare class PaymentResponseDto {
    paymentIntentId: string;
    clientSecret: string;
    amount: number;
    currency: string;
    status: string;
    orderId: string;
}

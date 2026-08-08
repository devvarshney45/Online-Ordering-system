import { PrismaService } from '../../common/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { CartService } from '../cart/cart.service';
import { PaymentsService } from '../payments/payments.service';
import { ProcessCheckoutDto } from './dto/checkout.dto';
export declare class CheckoutService {
    private readonly prisma;
    private readonly ordersService;
    private readonly cartService;
    private readonly paymentsService;
    constructor(prisma: PrismaService, ordersService: OrdersService, cartService: CartService, paymentsService: PaymentsService);
    processCheckout(tenantId: string, dto: ProcessCheckoutDto, userId?: string): Promise<{
        success: boolean;
        order: {
            branch: {
                code: string;
                id: string;
                name: string;
            };
            user: {
                id: string;
                email: string;
                firstName: string;
                lastName: string;
            } | null;
            items: {
                id: string;
                createdAt: Date;
                taxRate: import("@prisma/client/runtime/library").Decimal;
                menuItemId: string;
                quantity: number;
                unitPrice: import("@prisma/client/runtime/library").Decimal;
                selectedOptions: import("@prisma/client/runtime/library").JsonValue;
                notes: string | null;
                subtotal: import("@prisma/client/runtime/library").Decimal;
                menuItemName: string;
                orderId: string;
            }[];
            statusHistory: {
                status: import(".prisma/client").$Enums.OrderStatus;
                id: string;
                createdAt: Date;
                note: string | null;
                changedBy: string | null;
                orderId: string;
            }[];
        } & {
            status: import(".prisma/client").$Enums.OrderStatus;
            type: import(".prisma/client").$Enums.OrderType;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            branchId: string;
            userId: string | null;
            notes: string | null;
            qrCodeId: string | null;
            orderNumber: string;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            subtotal: import("@prisma/client/runtime/library").Decimal;
            taxAmount: import("@prisma/client/runtime/library").Decimal;
            discountAmount: import("@prisma/client/runtime/library").Decimal;
            totalAmount: import("@prisma/client/runtime/library").Decimal;
            tableNumber: string | null;
            deliveryAddress: import("@prisma/client/runtime/library").JsonValue | null;
            stripePaymentIntentId: string | null;
            estimatedReadyAt: Date | null;
            completedAt: Date | null;
            scheduledAt: Date | null;
            couponCode: string | null;
            couponDiscountAmount: import("@prisma/client/runtime/library").Decimal | null;
        };
        payment: import("../payments/dto/payments.dto").PaymentResponseDto | {
            orderId: string;
            status: string;
            amount: number;
        };
    }>;
}

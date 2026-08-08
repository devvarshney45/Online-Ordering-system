import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { KitchenService } from './kitchen.service';
import { OrderStatus } from '@prisma/client';
interface JoinBranchPayload {
    branchId: string;
    tenantId: string;
}
interface UpdateStatusPayload {
    tenantId: string;
    orderId: string;
    branchId: string;
    status: OrderStatus;
    note?: string;
}
export declare class KitchenGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly kitchenService;
    private readonly logger;
    server: Server;
    constructor(kitchenService: KitchenService);
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoinBranch(client: Socket, payload: JoinBranchPayload): {
        status: string;
        message: string;
        room?: undefined;
        branchId?: undefined;
    } | {
        status: string;
        room: string;
        branchId: string;
        message?: undefined;
    };
    handleLeaveBranch(client: Socket, payload: {
        branchId: string;
    }): {
        status: string;
    };
    handleUpdateStatus(client: Socket, payload: UpdateStatusPayload): Promise<{
        status: string;
        data: {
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
        message?: undefined;
    } | {
        status: string;
        message: string;
        data?: undefined;
    }>;
    handleOrderCreatedEvent(payload: {
        tenantId: string;
        orderId: string;
        orderNumber: string;
        branchId?: string;
    }): void;
    handleOrderStatusChangedEvent(payload: {
        tenantId: string;
        orderId: string;
        previousStatus: string;
        newStatus: string;
        branchId?: string;
    }): void;
}
export {};

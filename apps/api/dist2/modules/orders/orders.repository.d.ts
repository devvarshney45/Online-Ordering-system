import { PrismaService } from '../../common/prisma.service';
import { Order, OrderStatus, OrderType, Prisma } from '@prisma/client';
export type OrderWithRelations = Prisma.OrderGetPayload<{
    include: {
        items: true;
        statusHistory: {
            orderBy: {
                createdAt: 'desc';
            };
        };
        branch: {
            select: {
                id: true;
                name: true;
                code: true;
            };
        };
        user: {
            select: {
                id: true;
                firstName: true;
                lastName: true;
                email: true;
            };
        };
    };
}>;
export interface CreateOrderData {
    tenantId: string;
    branchId: string;
    userId?: string;
    orderNumber: string;
    type: OrderType;
    subtotal: number;
    taxAmount: number;
    totalAmount: number;
    notes?: string;
    tableNumber?: string;
    deliveryAddress?: object;
    qrCodeId?: string;
    scheduledAt?: Date;
    couponCode?: string;
    couponDiscountAmount?: number;
    items: Array<{
        menuItemId: string;
        menuItemName: string;
        quantity: number;
        unitPrice: number;
        taxRate: number;
        selectedOptions: object;
        notes?: string;
        subtotal: number;
    }>;
}
export declare class OrdersRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: CreateOrderData): Promise<OrderWithRelations>;
    findById(tenantId: string, orderId: string): Promise<OrderWithRelations | null>;
    findByOrderNumber(tenantId: string, orderNumber: string): Promise<Order | null>;
    findMany(tenantId: string, filters: {
        status?: OrderStatus;
        type?: OrderType;
        branchId?: string;
        page: number;
        limit: number;
    }): Promise<{
        data: OrderWithRelations[];
        total: number;
        page: number;
        limit: number;
    }>;
    updateStatus(tenantId: string, orderId: string, status: OrderStatus, note?: string, changedBy?: string): Promise<OrderWithRelations | null>;
    generateOrderNumber(tenantId: string): Promise<string>;
    private defaultIncludes;
}

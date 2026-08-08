import { OrderStatus } from '@prisma/client';
export declare class UpdateTicketStatusDto {
    status: OrderStatus;
    note?: string;
}
export declare class KitchenTicketItemDto {
    menuItemId: string;
    menuItemName: string;
    quantity: number;
    selectedOptions?: unknown;
    notes?: string | null;
}
export declare class KitchenTicketDto {
    id: string;
    orderNumber: string;
    tenantId: string;
    branchId: string;
    status: OrderStatus;
    type: string;
    tableNumber?: string | null;
    items: KitchenTicketItemDto[];
    createdAt: Date;
    elapsedMinutes: number;
}

import { OrderType, OrderStatus } from '@prisma/client';
export declare class OrderItemOptionDto {
    optionGroupId: string;
    optionId: string;
    optionName: string;
    additionalPrice: number;
}
export declare class CreateOrderItemDto {
    menuItemId: string;
    quantity: number;
    selectedOptions?: OrderItemOptionDto[];
    notes?: string;
}
export declare class DeliveryAddressDto {
    street: string;
    city: string;
    postalCode: string;
    instructions?: string;
}
export declare class CreateOrderDto {
    tenantId?: string;
    branchId: string;
    type: OrderType;
    items: CreateOrderItemDto[];
    tableNumber?: string;
    qrCodeId?: string;
    deliveryAddress?: DeliveryAddressDto;
    notes?: string;
    cartSessionId?: string;
    scheduledAt?: string;
    couponCode?: string;
}
export declare class UpdateOrderStatusDto {
    status: OrderStatus;
    note?: string;
}
export declare class OrderFiltersDto {
    status?: OrderStatus;
    type?: OrderType;
    branchId?: string;
    limit?: number;
    page?: number;
}

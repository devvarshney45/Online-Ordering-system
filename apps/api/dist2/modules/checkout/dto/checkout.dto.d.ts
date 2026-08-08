import { OrderType } from '@prisma/client';
import { CreateOrderItemDto } from '../../orders/dto/orders.dto';
export declare class ProcessCheckoutDto {
    tenantId: string;
    branchId: string;
    cartSessionId?: string;
    type: OrderType;
    items?: CreateOrderItemDto[];
    deliveryAddress?: any;
    tableNumber?: string;
    qrCodeId?: string;
    scheduledAt?: string;
    couponCode?: string;
    notes?: string;
}

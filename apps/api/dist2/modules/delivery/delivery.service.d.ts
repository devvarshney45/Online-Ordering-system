import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../common/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { AssignDriverDto, VerifyOtpDto } from './dto/delivery.dto';
export declare class DeliveryService {
    private readonly prisma;
    private readonly ordersService;
    private readonly eventEmitter;
    private readonly logger;
    private readonly otpStore;
    constructor(prisma: PrismaService, ordersService: OrdersService, eventEmitter: EventEmitter2);
    assignDriver(tenantId: string, orderId: string, dto: AssignDriverDto): Promise<{
        orderId: string;
        orderNumber: string;
        driverId: string;
        driverName: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        deliveryAddress: import("@prisma/client/runtime/library").JsonValue;
        otp: string;
    }>;
    getDriverDeliveries(tenantId: string, driverId: string): Promise<{
        id: string;
        orderNumber: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        deliveryAddress: import("@prisma/client/runtime/library").JsonValue;
        totalAmount: number;
        branchName: string;
        branchAddress: string;
        itemCount: number;
        createdAt: Date;
    }[]>;
    verifyOtpAndComplete(tenantId: string, orderId: string, driverId: string, dto: VerifyOtpDto): Promise<{
        orderId: string;
        orderNumber: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        message: string;
    }>;
    getStoredOtp(orderId: string): string | undefined;
    getOtpForOrder(tenantId: string, orderId: string): {
        orderId: string;
        otp?: string;
        hasOtp: boolean;
    };
}

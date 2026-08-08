import { DeliveryService } from './delivery.service';
import { AssignDriverDto, VerifyOtpDto } from './dto/delivery.dto';
import { JwtPayload } from '../../common/decorators/current-user.decorator';
export declare class DeliveryController {
    private readonly deliveryService;
    constructor(deliveryService: DeliveryService);
    assignDriver(tenantId: string, orderId: string, dto: AssignDriverDto): Promise<{
        orderId: string;
        orderNumber: string;
        driverId: string;
        driverName: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        deliveryAddress: import("@prisma/client/runtime/library").JsonValue;
        otp: string;
    }>;
    getMyDeliveries(tenantId: string, user: JwtPayload): Promise<{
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
    getOtp(tenantId: string, orderId: string): Promise<{
        orderId: string;
        otp?: string;
        hasOtp: boolean;
    }>;
    verifyOtp(tenantId: string, orderId: string, dto: VerifyOtpDto, user: JwtPayload): Promise<{
        orderId: string;
        orderNumber: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        message: string;
    }>;
}

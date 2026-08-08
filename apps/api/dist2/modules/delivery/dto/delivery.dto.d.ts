export declare class AssignDriverDto {
    driverId: string;
}
export declare class VerifyOtpDto {
    otp: string;
}
export declare class DeliveryStatusDto {
    orderId: string;
    orderNumber: string;
    driverId: string;
    status: string;
    deliveryAddress: unknown;
    otp?: string;
}

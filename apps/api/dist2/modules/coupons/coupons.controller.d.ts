import { CouponsService } from './coupons.service';
import { ValidateCouponDto } from './dto/coupons.dto';
export declare class CouponsController {
    private readonly couponsService;
    constructor(couponsService: CouponsService);
    validate(tenantId: string, dto: ValidateCouponDto): Promise<{
        code: string;
        discountType: string;
        discountValue: number;
        discountAmount: number;
        remainingUsage: number | null;
    }>;
}

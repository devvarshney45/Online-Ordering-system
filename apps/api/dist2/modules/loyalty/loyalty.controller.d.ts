import { LoyaltyService } from './loyalty.service';
import { JwtPayload } from '../../common/decorators/current-user.decorator';
export declare class LoyaltyController {
    private readonly loyaltyService;
    constructor(loyaltyService: LoyaltyService);
    getLoyaltyBalance(customerId: string, tenantIdHeader: string, user: JwtPayload): Promise<{
        customerId: string;
        points: number;
        tier: string;
        customer: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
    }>;
}

import { PrismaService } from '../../common/prisma.service';
export declare class LoyaltyService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getCustomerLoyalty(tenantId: string, customerId: string): Promise<{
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

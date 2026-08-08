import { PrismaService } from '../../common/prisma.service';
export declare class SubscriptionsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getSubscription(tenantId: string): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        planName: string;
        pricePerMonth: import("@prisma/client/runtime/library").Decimal;
        currentPeriodEnd: Date;
        maxBranches: number;
        maxOrdersPerMonth: number;
    }>;
    updateSubscriptionPlan(tenantId: string, planName: 'FREE' | 'PRO' | 'ENTERPRISE'): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        planName: string;
        pricePerMonth: import("@prisma/client/runtime/library").Decimal;
        currentPeriodEnd: Date;
        maxBranches: number;
        maxOrdersPerMonth: number;
    }>;
}

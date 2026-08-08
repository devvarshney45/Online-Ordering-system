import { SubscriptionsService } from './subscriptions.service';
export declare class SubscriptionsController {
    private readonly subscriptionsService;
    constructor(subscriptionsService: SubscriptionsService);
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
    updatePlan(tenantId: string, body: {
        planName: 'FREE' | 'PRO' | 'ENTERPRISE';
    }): Promise<{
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

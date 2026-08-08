import { PrismaService } from '../../common/prisma.service';
export declare class ReportingService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getSalesReport(tenantId: string): Promise<{
        tenantId: string;
        totalOrders: number;
        totalRevenue: number;
        averageOrderValue: number;
        byStatus: Record<string, number>;
    }>;
}

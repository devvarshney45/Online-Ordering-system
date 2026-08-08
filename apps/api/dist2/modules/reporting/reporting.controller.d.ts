import { JwtPayload } from '../../common/decorators/current-user.decorator';
import { ReportingService } from './reporting.service';
export declare class ReportingController {
    private readonly reportingService;
    constructor(reportingService: ReportingService);
    getSalesReport(user: JwtPayload): Promise<{
        tenantId: string;
        totalOrders: number;
        totalRevenue: number;
        averageOrderValue: number;
        byStatus: Record<string, number>;
    }>;
}

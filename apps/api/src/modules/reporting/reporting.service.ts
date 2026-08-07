import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class ReportingService {
  constructor(private readonly prisma: PrismaService) {}

  async getSalesReport(tenantId: string) {
    const where = { tenantId };

    const [totalOrdersResult, totalRevenueResult, statusCounts] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.aggregate({
        where,
        _sum: { totalAmount: true },
      }),
      this.prisma.order.groupBy({
        by: ['status'],
        where,
        _count: { _all: true },
      }),
    ]);

    const totalRevenue = Number(totalRevenueResult._sum.totalAmount || 0);
    const averageOrderValue = totalOrdersResult > 0 ? totalRevenue / totalOrdersResult : 0;

    const byStatus: Record<string, number> = {};
    for (const row of statusCounts) {
      byStatus[row.status] = row._count._all;
    }

    return {
      tenantId,
      totalOrders: totalOrdersResult,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      byStatus,
    };
  }
}

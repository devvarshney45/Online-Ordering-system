import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class SubscriptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSubscription(tenantId: string) {
    let sub = await this.prisma.tenantSubscription.findUnique({ where: { tenantId } });
    if (!sub) {
      const thirtyDays = new Date();
      thirtyDays.setDate(thirtyDays.getDate() + 30);
      sub = await this.prisma.tenantSubscription.create({
        data: {
          tenantId,
          planName: 'PRO',
          status: 'ACTIVE',
          pricePerMonth: 99.00,
          currentPeriodEnd: thirtyDays,
        },
      });
    }
    return sub;
  }

  async updateSubscriptionPlan(tenantId: string, planName: 'FREE' | 'PRO' | 'ENTERPRISE') {
    const price = planName === 'FREE' ? 0 : planName === 'PRO' ? 99 : 299;
    const maxBranches = planName === 'FREE' ? 1 : planName === 'PRO' ? 5 : 50;
    const maxOrders = planName === 'FREE' ? 500 : planName === 'PRO' ? 5000 : 50000;

    return this.prisma.tenantSubscription.upsert({
      where: { tenantId },
      update: {
        planName,
        pricePerMonth: price,
        maxBranches,
        maxOrdersPerMonth: maxOrders,
        status: 'ACTIVE',
      },
      create: {
        tenantId,
        planName,
        pricePerMonth: price,
        maxBranches,
        maxOrdersPerMonth: maxOrders,
        status: 'ACTIVE',
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });
  }
}

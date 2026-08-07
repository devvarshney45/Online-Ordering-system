import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class LoyaltyService {
  constructor(private readonly prisma: PrismaService) {}

  async getCustomerLoyalty(tenantId: string, customerId: string) {
    const profile = await this.prisma.customerProfile.findFirst({
      where: { tenantId, userId: customerId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException(`Customer profile not found for customer ${customerId}`);
    }

    const points = profile.loyaltyPoints;
    let tier = 'MEMBER';
    if (points >= 1000) tier = 'GOLD';
    else if (points >= 500) tier = 'SILVER';
    else if (points >= 100) tier = 'BRONZE';

    return {
      customerId: profile.userId,
      points,
      tier,
      customer: profile.user,
    };
  }
}

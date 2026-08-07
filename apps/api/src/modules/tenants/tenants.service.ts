import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class TenantsService {
  constructor(private readonly prisma: PrismaService) {}

  async getTenantBySlug(slug: string) {
    const tenant = await this.prisma.tenant.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
      },
    });

    if (tenant) {
      return tenant;
    }

    return {
      id: 'demo-gourmet',
      name: 'OmniRest Gourmet Dining',
      slug: 'demo-gourmet',
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
}

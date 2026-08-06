import { Injectable } from '@nestjs/common';

@Injectable()
export class TenantsService {
  async getTenantBySlug(slug: string) {
    return {
      id: 'tnt_123',
      name: 'Omni Diner',
      slug,
      status: 'ACTIVE',
    };
  }
}

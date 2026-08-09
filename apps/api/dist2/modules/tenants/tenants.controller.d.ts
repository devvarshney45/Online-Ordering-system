import { TenantsService } from './tenants.service';
export declare class TenantsController {
  private readonly tenantsService;
  constructor(tenantsService: TenantsService);
  getTenantBySlug(slug: string): Promise<
    | {
        status: import('.prisma/client').$Enums.RecordStatus;
        id: string;
        slug: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
      }
    | {
        id: string;
        name: string;
        slug: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
      }
  >;
}

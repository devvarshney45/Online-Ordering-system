import { PrismaService } from '../../common/prisma.service';
export declare class TenantsService {
  private readonly prisma;
  constructor(prisma: PrismaService);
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

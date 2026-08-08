import { PrismaService } from './prisma.service';
export declare class TenantCacheService {
    private readonly prisma;
    private readonly cache;
    private readonly TTL_MS;
    constructor(prisma: PrismaService);
    resolveTenantId(tenantIdentifier: string): Promise<string | null>;
    warmCache(slug: string, uuid: string): void;
    invalidate(slug: string): void;
}

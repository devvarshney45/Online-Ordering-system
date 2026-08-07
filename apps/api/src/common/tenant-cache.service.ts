import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * In-memory cache that maps tenant slug → tenant UUID.
 * This avoids repeated DB lookups for every request.
 * TTL is 5 minutes after which the cache entry is refreshed.
 */
@Injectable()
export class TenantCacheService {
  private readonly cache = new Map<string, { id: string; expiresAt: number }>();
  private readonly TTL_MS = 5 * 60 * 1000; // 5 minutes

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Resolve a tenant identifier (slug or UUID) to the canonical UUID.
   * Returns the input unchanged if it already looks like a UUID.
   */
  async resolveTenantId(tenantIdentifier: string): Promise<string | null> {
    if (!tenantIdentifier) return null;

    // Already a UUID — return as-is
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantIdentifier)) {
      return tenantIdentifier;
    }

    const now = Date.now();
    const cached = this.cache.get(tenantIdentifier);
    if (cached && cached.expiresAt > now) {
      return cached.id;
    }

    // Fetch from DB
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug: tenantIdentifier },
      select: { id: true },
    });

    if (!tenant) return null;

    this.cache.set(tenantIdentifier, { id: tenant.id, expiresAt: now + this.TTL_MS });
    return tenant.id;
  }

  /**
   * Warm the cache for a known tenant slug → UUID pair.
   * Call this on application startup if you know the mapping.
   */
  warmCache(slug: string, uuid: string): void {
    this.cache.set(slug, { id: uuid, expiresAt: Date.now() + this.TTL_MS });
  }

  /**
   * Invalidate a specific slug from the cache.
   */
  invalidate(slug: string): void {
    this.cache.delete(slug);
  }
}

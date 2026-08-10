import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { RedisService } from '../../common/redis.service';
import { CartSession, CartItem, MenuItem } from '@prisma/client';

export type CartItemWithMenu = CartItem & { menuItem: MenuItem };
export type CartSessionWithItems = CartSession & { items: CartItemWithMenu[] };

const CART_TTL_SECONDS = 60 * 60 * 24; // 24 hours
const CART_KEY_PREFIX = 'cart:';

@Injectable()
export class CartRepository {
  private readonly logger = new Logger(CartRepository.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  private cacheKey(tenantId: string, sessionId: string): string {
    return `${CART_KEY_PREFIX}${tenantId}:${sessionId}`;
  }

  async findOrCreateSession(
    tenantId: string,
    sessionId: string,
    branchId?: string,
    userId?: string,
  ): Promise<CartSessionWithItems> {
    // Try cache first
    const cached = await this.getFromCache(tenantId, sessionId);
    if (cached) return cached;

    // Try DB
    let session = await this.prisma.cartSession.findUnique({
      where: { tenantId_sessionId: { tenantId, sessionId } },
      include: { items: { include: { menuItem: true } } },
    });

    if (!session || session.expiresAt < new Date()) {
      session = await this.prisma.cartSession.upsert({
        where: { tenantId_sessionId: { tenantId, sessionId } },
        update: {
          expiresAt: new Date(Date.now() + CART_TTL_SECONDS * 1000),
          ...(branchId && { branchId }),
          ...(userId && { userId }),
        },
        create: {
          tenantId,
          sessionId,
          branchId: branchId ?? null,
          userId: userId ?? null,
          expiresAt: new Date(Date.now() + CART_TTL_SECONDS * 1000),
        },
        include: { items: { include: { menuItem: true } } },
      });
    }

    await this.setCache(tenantId, sessionId, session);
    return session as CartSessionWithItems;
  }

  async getSession(tenantId: string, sessionId: string): Promise<CartSessionWithItems | null> {
    const cached = await this.getFromCache(tenantId, sessionId);
    if (cached) return cached;

    const session = await this.prisma.cartSession.findUnique({
      where: { tenantId_sessionId: { tenantId, sessionId } },
      include: { items: { include: { menuItem: true } } },
    });

    if (!session || session.expiresAt < new Date()) return null;

    await this.setCache(tenantId, sessionId, session);
    return session as CartSessionWithItems;
  }

  async addItem(
    sessionId: string,
    menuItemId: string,
    quantity: number,
    unitPrice: number,
    selectedOptions: object,
    notes?: string,
  ): Promise<CartItem> {
    const session = await this.prisma.cartSession.findUnique({
      where: { id: sessionId },
    });
    if (!session) throw new Error('Cart session not found');

    const item = await this.prisma.cartItem.create({
      data: {
        cartSessionId: sessionId,
        menuItemId,
        quantity,
        unitPrice,
        selectedOptions: selectedOptions as never,
        notes: notes ?? null,
      },
    });

    await this.invalidateCache(session.tenantId, session.sessionId);
    return item;
  }

  async updateItem(
    cartItemId: string,
    tenantId: string,
    sessionId: string,
    quantity: number,
    selectedOptions?: object,
    notes?: string,
  ): Promise<CartItem | null> {
    const updated = await this.prisma.cartItem.updateMany({
      where: {
        id: cartItemId,
        cartSession: { tenantId, sessionId },
      },
      data: {
        quantity,
        ...(selectedOptions !== undefined && { selectedOptions: selectedOptions as never }),
        ...(notes !== undefined && { notes }),
      },
    });
    if (updated.count === 0) return null;

    await this.invalidateCache(tenantId, sessionId);

    return this.prisma.cartItem.findUnique({ where: { id: cartItemId } });
  }

  async removeItem(cartItemId: string, tenantId: string, sessionId: string): Promise<boolean> {
    const deleted = await this.prisma.cartItem.deleteMany({
      where: {
        id: cartItemId,
        cartSession: { tenantId, sessionId },
      },
    });
    if (deleted.count > 0) {
      await this.invalidateCache(tenantId, sessionId);
      return true;
    }
    return false;
  }

  async clearCart(tenantId: string, sessionId: string): Promise<void> {
    const session = await this.prisma.cartSession.findUnique({
      where: { tenantId_sessionId: { tenantId, sessionId } },
    });
    if (!session) return;

    await this.prisma.cartItem.deleteMany({ where: { cartSessionId: session.id } });
    await this.invalidateCache(tenantId, sessionId);
  }

  async deleteSession(tenantId: string, sessionId: string): Promise<void> {
    await this.prisma.cartSession.deleteMany({
      where: { tenantId, sessionId },
    });
    await this.invalidateCache(tenantId, sessionId);
  }

  // ── Redis helpers ──────────────────────────────────────────────────────────

  private async getFromCache(
    tenantId: string,
    sessionId: string,
  ): Promise<CartSessionWithItems | null> {
    try {
      const client = this.redis.getClient();
      if (!client || client.status !== 'ready') return null;

      const raw = await client.get(this.cacheKey(tenantId, sessionId));
      if (!raw) return null;

      const data = JSON.parse(raw) as CartSessionWithItems;
      // Re-hydrate date fields
      data.expiresAt = new Date(data.expiresAt);
      data.createdAt = new Date(data.createdAt);
      data.updatedAt = new Date(data.updatedAt);
      return data;
    } catch (err) {
      this.logger.warn(`Cache read failed: ${(err as Error).message}`);
      return null;
    }
  }

  private async setCache(
    tenantId: string,
    sessionId: string,
    data: CartSessionWithItems,
  ): Promise<void> {
    try {
      const client = this.redis.getClient();
      if (!client || client.status !== 'ready') return;

      await client.set(
        this.cacheKey(tenantId, sessionId),
        JSON.stringify(data),
        'EX',
        CART_TTL_SECONDS,
      );
    } catch (err) {
      this.logger.warn(`Cache write failed: ${(err as Error).message}`);
    }
  }

  private async invalidateCache(tenantId: string, sessionId: string): Promise<void> {
    try {
      const client = this.redis.getClient();
      if (!client || client.status !== 'ready') return;

      await client.del(this.cacheKey(tenantId, sessionId));
    } catch (err) {
      this.logger.warn(`Cache invalidation failed: ${(err as Error).message}`);
    }
  }
}

import { PrismaService } from '../../common/prisma.service';
import { RedisService } from '../../common/redis.service';
import { CartSession, CartItem, MenuItem } from '@prisma/client';
export type CartItemWithMenu = CartItem & {
  menuItem: MenuItem;
};
export type CartSessionWithItems = CartSession & {
  items: CartItemWithMenu[];
};
export declare class CartRepository {
  private readonly prisma;
  private readonly redis;
  private readonly logger;
  constructor(prisma: PrismaService, redis: RedisService);
  private cacheKey;
  findOrCreateSession(
    tenantId: string,
    sessionId: string,
    branchId?: string,
    userId?: string,
  ): Promise<CartSessionWithItems>;
  getSession(tenantId: string, sessionId: string): Promise<CartSessionWithItems | null>;
  addItem(
    sessionId: string,
    menuItemId: string,
    quantity: number,
    unitPrice: number,
    selectedOptions: object,
    notes?: string,
  ): Promise<CartItem>;
  updateItem(
    cartItemId: string,
    tenantId: string,
    sessionId: string,
    quantity: number,
    selectedOptions?: object,
    notes?: string,
  ): Promise<CartItem | null>;
  removeItem(cartItemId: string, tenantId: string, sessionId: string): Promise<boolean>;
  clearCart(tenantId: string, sessionId: string): Promise<void>;
  deleteSession(tenantId: string, sessionId: string): Promise<void>;
  private getFromCache;
  private setCache;
  private invalidateCache;
}

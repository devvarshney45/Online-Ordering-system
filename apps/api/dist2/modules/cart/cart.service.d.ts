import { PrismaService } from '../../common/prisma.service';
import { CartRepository } from './cart.repository';
import { AddCartItemDto, UpdateCartItemDto, CartResponseDto } from './dto/cart.dto';
export declare class CartService {
  private readonly cartRepo;
  private readonly prisma;
  private readonly logger;
  constructor(cartRepo: CartRepository, prisma: PrismaService);
  getCart(tenantId: string, sessionId: string, branchId?: string): Promise<CartResponseDto>;
  addItem(
    tenantId: string,
    sessionId: string,
    dto: AddCartItemDto,
    branchId?: string,
  ): Promise<CartResponseDto>;
  updateItem(
    tenantId: string,
    sessionId: string,
    cartItemId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartResponseDto>;
  removeItem(tenantId: string, sessionId: string, cartItemId: string): Promise<CartResponseDto>;
  clearCart(tenantId: string, sessionId: string): Promise<void>;
  private resolveMenuItem;
  private validateOptions;
  private buildCartResponse;
}

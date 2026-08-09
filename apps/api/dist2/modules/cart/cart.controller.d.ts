import { CartService } from './cart.service';
import { AddCartItemDto, UpdateCartItemDto, CartResponseDto } from './dto/cart.dto';
import { JwtPayload } from '../../common/decorators/current-user.decorator';
export declare class CartController {
  private readonly cartService;
  constructor(cartService: CartService);
  getCart(
    tenantIdHeader: string,
    sessionId: string,
    branchId?: string,
    user?: JwtPayload,
  ): Promise<CartResponseDto>;
  addItem(
    tenantIdHeader: string,
    sessionId: string,
    dto: AddCartItemDto,
    branchId?: string,
    user?: JwtPayload,
  ): Promise<CartResponseDto>;
  updateItem(
    tenantIdHeader: string,
    sessionId: string,
    itemId: string,
    dto: UpdateCartItemDto,
    user?: JwtPayload,
  ): Promise<CartResponseDto>;
  removeItem(
    tenantIdHeader: string,
    sessionId: string,
    itemId: string,
    user?: JwtPayload,
  ): Promise<CartResponseDto>;
  clearCart(
    tenantIdHeader: string,
    sessionId: string,
    user?: JwtPayload,
  ): Promise<{
    message: string;
  }>;
}

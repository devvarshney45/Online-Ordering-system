import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Headers,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddCartItemDto, UpdateCartItemDto, CartResponseDto } from './dto/cart.dto';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@ApiTags('Cart')
@ApiHeader({
  name: 'x-tenant-id',
  description: 'Tenant identifier (required when not using JWT)',
  required: false,
})
@ApiHeader({
  name: 'x-session-id',
  description: 'Cart session identifier (UUID). Generate on client side for guest carts.',
  required: true,
})
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  /**
   * GET /cart
   * Returns the active cart for the given session.
   * Works for both authenticated and guest users.
   */
  @Get()
  @ApiOperation({ summary: 'Get active cart', description: 'Returns cart contents and totals' })
  @ApiResponse({ status: 200, description: 'Cart retrieved successfully', type: CartResponseDto })
  @ApiQuery({
    name: 'branchId',
    required: false,
    description: 'Branch context for item availability',
  })
  async getCart(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Headers('x-session-id') sessionId: string,
    @Query('branchId') branchId?: string,
    @CurrentUser() user?: JwtPayload,
  ): Promise<CartResponseDto> {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.cartService.getCart(tenantId, sessionId, branchId);
  }

  /**
   * POST /cart/items
   * Add a menu item to the cart.
   */
  @Post('items')
  @ApiOperation({
    summary: 'Add item to cart',
    description: 'Validates availability and adds item with option customizations',
  })
  @ApiResponse({ status: 201, description: 'Item added successfully', type: CartResponseDto })
  @ApiResponse({ status: 400, description: 'Item unavailable or invalid options' })
  @ApiResponse({ status: 404, description: 'Menu item not found' })
  async addItem(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Headers('x-session-id') sessionId: string,
    @Body() dto: AddCartItemDto,
    @Query('branchId') branchId?: string,
    @CurrentUser() user?: JwtPayload,
  ): Promise<CartResponseDto> {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.cartService.addItem(tenantId, sessionId, dto, branchId);
  }

  /**
   * PATCH /cart/items/:itemId
   * Update quantity or options of a specific cart item.
   * Setting quantity to 0 removes the item.
   */
  @Patch('items/:itemId')
  @ApiOperation({
    summary: 'Update cart item',
    description: 'Update quantity or options. Set quantity=0 to remove.',
  })
  @ApiParam({ name: 'itemId', description: 'Cart item ID' })
  @ApiResponse({ status: 200, description: 'Cart item updated', type: CartResponseDto })
  @ApiResponse({ status: 404, description: 'Cart item not found in session' })
  async updateItem(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Headers('x-session-id') sessionId: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: UpdateCartItemDto,
    @CurrentUser() user?: JwtPayload,
  ): Promise<CartResponseDto> {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.cartService.updateItem(tenantId, sessionId, itemId, dto);
  }

  /**
   * DELETE /cart/items/:itemId
   * Remove a specific item from the cart.
   */
  @Delete('items/:itemId')
  @ApiOperation({ summary: 'Remove item from cart' })
  @ApiParam({ name: 'itemId', description: 'Cart item ID' })
  @ApiResponse({ status: 200, description: 'Item removed', type: CartResponseDto })
  @ApiResponse({ status: 404, description: 'Cart item not found in session' })
  async removeItem(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Headers('x-session-id') sessionId: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @CurrentUser() user?: JwtPayload,
  ): Promise<CartResponseDto> {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.cartService.removeItem(tenantId, sessionId, itemId);
  }

  /**
   * DELETE /cart
   * Clear all items from the cart.
   */
  @Delete()
  @ApiOperation({ summary: 'Clear cart', description: 'Remove all items from the cart' })
  @ApiResponse({ status: 200, description: 'Cart cleared successfully' })
  async clearCart(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Headers('x-session-id') sessionId: string,
    @CurrentUser() user?: JwtPayload,
  ): Promise<{ message: string }> {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    await this.cartService.clearCart(tenantId, sessionId);
    return { message: 'Cart cleared successfully' };
  }
}

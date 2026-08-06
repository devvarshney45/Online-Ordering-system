import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Cart')
@Controller('cart')
export class CartController {
  @Get()
  @ApiOperation({ summary: 'Get active cart items' })
  async getCart() {
    return { items: [], subtotal: 0.0 };
  }

  @Post('items')
  @ApiOperation({ summary: 'Add item to active cart' })
  async addItem(@Body() body: { menuItemId: string; quantity: number }) {
    return { message: 'Item added to cart', body };
  }
}

import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Checkout')
@Controller('checkout')
export class CheckoutController {
  @Post('process')
  @ApiOperation({ summary: 'Process checkout cart into order' })
  async processCheckout(@Body() body: { tenantId: string; deliveryAddress: string }) {
    return {
      orderId: 'ord_mock_999',
      orderNumber: 'ORD-2026-001',
      status: 'PENDING',
      deliveryAddress: body.deliveryAddress,
    };
  }
}

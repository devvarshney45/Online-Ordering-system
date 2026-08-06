import { Controller, Get, Param, Patch, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  @Get(':id')
  @ApiOperation({ summary: 'Get order details by ID' })
  async getOrder(@Param('id') id: string) {
    return {
      id,
      orderNumber: 'ORD-2026-001',
      status: 'CONFIRMED',
      totalAmount: 34.5,
    };
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update order status' })
  async updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return { id, status: body.status, message: 'Status updated' };
  }
}

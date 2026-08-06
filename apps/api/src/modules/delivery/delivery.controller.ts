import { Controller, Get, Param, Patch, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Delivery Management')
@Controller('delivery')
export class DeliveryController {
  @Get('driver/:driverId')
  @ApiOperation({ summary: 'Get assigned deliveries for driver' })
  async getDriverDeliveries(@Param('driverId') driverId: string) {
    return [{ deliveryId: 'del_10', driverId, status: 'IN_TRANSIT', address: '123 Main Street' }];
  }

  @Patch(':id/assign')
  @ApiOperation({ summary: 'Assign driver to delivery' })
  async assignDriver(@Param('id') id: string, @Body() body: { driverId: string }) {
    return { deliveryId: id, driverId: body.driverId, status: 'ASSIGNED' };
  }
}

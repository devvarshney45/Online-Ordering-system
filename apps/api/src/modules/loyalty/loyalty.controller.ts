import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Loyalty Program')
@Controller('loyalty')
export class LoyaltyController {
  @Get('customer/:customerId')
  @ApiOperation({ summary: 'Get customer loyalty balance' })
  async getLoyaltyBalance(@Param('customerId') customerId: string) {
    return { customerId, points: 250, tier: 'GOLD' };
  }
}

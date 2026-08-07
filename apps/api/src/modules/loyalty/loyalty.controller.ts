import { Controller, Get, Param, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { LoyaltyService } from './loyalty.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/decorators/current-user.decorator';

@ApiTags('Loyalty Program')
@Controller('loyalty')
export class LoyaltyController {
  constructor(private readonly loyaltyService: LoyaltyService) {}

  @Get('customer/:customerId')
  @ApiOperation({ summary: 'Get customer loyalty balance' })
  async getLoyaltyBalance(
    @Param('customerId') customerId: string,
    @Headers('x-tenant-id') tenantIdHeader: string,
    @CurrentUser() user: JwtPayload,
  ) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.loyaltyService.getCustomerLoyalty(tenantId, customerId);
  }
}

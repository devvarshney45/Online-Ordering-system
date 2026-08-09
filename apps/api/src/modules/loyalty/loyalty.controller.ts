import { Body, Controller, Get, Param, Post, Headers } from '@nestjs/common';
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
    const resolvedCustomerId = user?.sub ?? customerId;
    return this.loyaltyService.getCustomerLoyalty(tenantId, resolvedCustomerId);
  }

  @Post('customer/earn')
  @ApiOperation({ summary: 'Earn loyalty points' })
  async earnPoints(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @CurrentUser() user: JwtPayload,
    @Body() body: { points: number },
  ) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.loyaltyService.earnPoints(tenantId, user.sub, body.points);
  }

  @Post('customer/redeem')
  @ApiOperation({ summary: 'Redeem loyalty points' })
  async redeemPoints(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @CurrentUser() user: JwtPayload,
    @Body() body: { points: number },
  ) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.loyaltyService.redeemPoints(tenantId, user.sub, body.points);
  }
}

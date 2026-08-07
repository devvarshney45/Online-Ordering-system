import { Controller, Get, Patch, Body, Headers, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SubscriptionsService } from './subscriptions.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('SaaS Subscription Management')
@Controller('subscriptions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('my-plan')
  @Public()
  @ApiOperation({ summary: 'Get current tenant subscription plan' })
  async getSubscription(@Headers('x-tenant-id') tenantId: string) {
    return this.subscriptionsService.getSubscription(tenantId);
  }

  @Patch('change-plan')
  @ApiOperation({ summary: 'Upgrade or downgrade subscription plan' })
  async updatePlan(
    @Headers('x-tenant-id') tenantId: string,
    @Body() body: { planName: 'FREE' | 'PRO' | 'ENTERPRISE' },
  ) {
    return this.subscriptionsService.updateSubscriptionPlan(tenantId, body.planName);
  }
}

import { Controller, Get, Patch, Post, Body, Headers, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { AdminConfigService, TenantConfig } from './admin-config.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Admin Configuration')
@Controller('admin-config')
export class AdminConfigController {
  constructor(private readonly adminConfigService: AdminConfigService) {}

  @Get()
  @ApiOperation({ summary: 'Get global SaaS system & tenant configurations' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getConfig(@Headers('x-tenant-id') tenantId?: string) {
    return this.adminConfigService.getConfig(tenantId || 'demo-gourmet');
  }

  @Patch()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update global SaaS & tenant settings' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async updateConfig(
    @Headers('x-tenant-id') tenantId: string = 'demo-gourmet',
    @Body() body: Partial<TenantConfig>,
    @CurrentUser() user: JwtPayload,
  ) {
    const updated = this.adminConfigService.updateConfig(tenantId, body, user.sub);
    return { message: 'Configuration updated successfully', config: updated };
  }

  @Get('audit-logs')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Platform Administrator view of tenant audit logs' })
  async getAuditLogs(
    @Headers('x-tenant-id') tenantId: string = 'demo-gourmet',
    @Query('limit') limit?: number,
  ) {
    return this.adminConfigService.getAuditLogs(tenantId, limit ? Number(limit) : 50);
  }

  @Get('gateway')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get tenant payment & notification gateway configuration status (masked)',
  })
  async getGatewayConfig(@Headers('x-tenant-id') tenantId: string = 'demo-gourmet') {
    return this.adminConfigService.getGatewayConfig(tenantId);
  }

  @Post('gateway')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Configure tenant-level payment and notification gateway API keys (encrypted)',
  })
  async setGatewayConfig(
    @Headers('x-tenant-id') tenantId: string = 'demo-gourmet',
    @Body()
    body: {
      paymentProvider?: string;
      paymentKey?: string;
      notificationProvider?: string;
      notificationKey?: string;
    },
    @CurrentUser() user: JwtPayload,
  ) {
    return this.adminConfigService.setGatewayConfig(tenantId, body, user.sub);
  }
}

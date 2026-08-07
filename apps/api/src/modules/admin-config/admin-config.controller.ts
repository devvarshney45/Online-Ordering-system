import { Controller, Get, Patch, Body, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { AdminConfigService, TenantConfig } from './admin-config.service';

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
  @ApiOperation({ summary: 'Update global SaaS & tenant settings' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async updateConfig(
    @Headers('x-tenant-id') tenantId: string = 'demo-gourmet',
    @Body() body: Partial<TenantConfig>,
  ) {
    const updated = this.adminConfigService.updateConfig(tenantId, body);
    return { message: 'Configuration updated successfully', config: updated };
  }
}

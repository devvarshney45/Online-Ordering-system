import { Controller, Get, Patch, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Admin Configuration')
@Controller('admin-config')
export class AdminConfigController {
  @Get()
  @ApiOperation({ summary: 'Get global SaaS system configurations' })
  async getConfig() {
    return {
      maintenanceMode: false,
      supportedCurrencies: ['USD', 'EUR', 'GBP'],
      taxRateDefault: 0.08,
    };
  }

  @Patch()
  @ApiOperation({ summary: 'Update global SaaS settings' })
  async updateConfig(@Body() body: Record<string, unknown>) {
    return { message: 'Configuration updated', body };
  }
}

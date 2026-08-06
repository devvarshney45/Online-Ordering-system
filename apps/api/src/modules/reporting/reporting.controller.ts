import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Reporting & Analytics')
@Controller('reporting')
export class ReportingController {
  @Get('sales')
  @ApiOperation({ summary: 'Get revenue analytics report' })
  async getSalesReport(@Query('tenantId') tenantId: string) {
    return {
      tenantId,
      totalOrders: 1420,
      totalRevenue: 48950.0,
      averageOrderValue: 34.47,
    };
  }
}

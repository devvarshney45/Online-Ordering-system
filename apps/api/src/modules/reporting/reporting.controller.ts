import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReportingService } from './reporting.service';

@ApiTags('Reporting & Analytics')
@Controller('reporting')
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}

  @Get('sales')
  @ApiOperation({ summary: 'Get revenue analytics report' })
  async getSalesReport(@Query('tenantId') tenantId: string) {
    return this.reportingService.getSalesReport(tenantId);
  }
}

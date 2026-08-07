import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { ReportingService } from './reporting.service';

@ApiTags('Reporting & Analytics')
@Controller('reporting')
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}

  @Get('sales')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get revenue analytics report' })
  async getSalesReport(@CurrentUser() user: JwtPayload) {
    return this.reportingService.getSalesReport(user.tenantId);
  }
}

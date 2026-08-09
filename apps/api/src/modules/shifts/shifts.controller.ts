import { Controller, Get, Post, Patch, Param, Body, Headers, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ShiftsService } from './shifts.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Employee Shifts & Cash Drawer')
@Controller('shifts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ShiftsController {
  constructor(private readonly shiftsService: ShiftsService) {}

  @Post('clock-in')
  @Public()
  @ApiOperation({ summary: 'Employee clock in' })
  async clockIn(
    @Headers('x-tenant-id') tenantId: string,
    @Body() body: { branchId: string; userId: string; userName: string },
  ) {
    return this.shiftsService.clockIn(
      tenantId || 'demo-gourmet',
      body.branchId,
      body.userId,
      body.userName,
    );
  }

  @Patch(':shiftId/clock-out')
  @Public()
  @ApiOperation({ summary: 'Employee clock out' })
  async clockOut(
    @Headers('x-tenant-id') tenantId: string,
    @Param('shiftId') shiftId: string,
    @Body() body: { notes?: string },
  ) {
    return this.shiftsService.clockOut(tenantId || 'demo-gourmet', shiftId, body.notes);
  }

  @Get('active/branch/:branchId')
  @Public()
  @ApiOperation({ summary: 'Get active employee shifts' })
  async getActiveShifts(
    @Headers('x-tenant-id') tenantId: string,
    @Param('branchId') branchId: string,
  ) {
    return this.shiftsService.getActiveShifts(tenantId || 'demo-gourmet', branchId);
  }

  @Post('cash-drawer/open')
  @Public()
  @ApiOperation({ summary: 'Open cash drawer for shift' })
  async openCashDrawer(
    @Headers('x-tenant-id') tenantId: string,
    @Body() body: { branchId: string; cashierId: string; cashierName: string; floatAmount: number },
  ) {
    return this.shiftsService.openCashDrawer(
      tenantId || 'demo-gourmet',
      body.branchId,
      body.cashierId,
      body.cashierName,
      body.floatAmount,
    );
  }

  @Patch('cash-drawer/:id/close')
  @Public()
  @ApiOperation({ summary: 'Close cash drawer & reconcile' })
  async closeCashDrawer(
    @Headers('x-tenant-id') tenantId: string,
    @Param('id') id: string,
    @Body() body: { actualCash: number; expectedCash: number; notes?: string },
  ) {
    return this.shiftsService.closeCashDrawer(
      tenantId || 'demo-gourmet',
      id,
      body.actualCash,
      body.expectedCash,
      body.notes,
    );
  }
}

import { Controller, Get, Post, Patch, Param, Body, Headers, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TablesService } from './tables.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Tables & Reservations')
@Controller('tables')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TablesController {
  constructor(private readonly tablesService: TablesService) {}

  @Get('branch/:branchId')
  @Public()
  @ApiOperation({ summary: 'Get tables for branch' })
  async getTables(@Headers('x-tenant-id') tenantId: string, @Param('branchId') branchId: string) {
    return this.tablesService.getBranchTables(tenantId || 'demo-gourmet', branchId);
  }

  @Post('branch/:branchId')
  @Public()
  @ApiOperation({ summary: 'Create restaurant table' })
  async createTable(
    @Headers('x-tenant-id') tenantId: string,
    @Param('branchId') branchId: string,
    @Body() body: { tableNumber: string; capacity?: number },
  ) {
    return this.tablesService.createTable(tenantId || 'demo-gourmet', branchId, body);
  }

  @Patch(':tableId/status')
  @Public()
  @ApiOperation({ summary: 'Update table status' })
  async updateStatus(
    @Headers('x-tenant-id') tenantId: string,
    @Param('tableId') tableId: string,
    @Body() body: { status: 'VACANT' | 'OCCUPIED' | 'RESERVED' },
  ) {
    return this.tablesService.updateTableStatus(tenantId || 'demo-gourmet', tableId, body.status);
  }

  @Get('reservations/branch/:branchId')
  @Public()
  @ApiOperation({ summary: 'Get table reservations' })
  async getReservations(
    @Headers('x-tenant-id') tenantId: string,
    @Param('branchId') branchId: string,
  ) {
    return this.tablesService.getReservations(tenantId || 'demo-gourmet', branchId);
  }

  @Post('reservations/branch/:branchId')
  @Public()
  @ApiOperation({ summary: 'Create table reservation' })
  async createReservation(
    @Headers('x-tenant-id') tenantId: string,
    @Param('branchId') branchId: string,
    @Body()
    body: {
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      guestCount: number;
      reservationTime: string;
      notes?: string;
    },
  ) {
    return this.tablesService.createReservation(tenantId || 'demo-gourmet', branchId, body);
  }
}

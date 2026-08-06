import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Kitchen Display System')
@Controller('kitchen')
export class KitchenController {
  @Get('tickets/:branchId')
  @ApiOperation({ summary: 'Get active kitchen tickets for branch' })
  async getTickets(@Param('branchId') branchId: string) {
    return [{ ticketId: 'k_1', branchId, orderNumber: 'ORD-2026-001', status: 'IN_PREPARATION' }];
  }
}

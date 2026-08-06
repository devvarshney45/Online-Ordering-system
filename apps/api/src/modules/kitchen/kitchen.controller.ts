import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Headers,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { KitchenService } from './kitchen.service';
import { KitchenTicketDto, UpdateTicketStatusDto } from './dto/kitchen.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Kitchen Display System')
@Controller('kitchen')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class KitchenController {
  constructor(private readonly kitchenService: KitchenService) {}

  @Get('tickets/:branchId')
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.TENANT_ADMIN,
    UserRole.BRANCH_MANAGER,
    UserRole.KITCHEN_STAFF,
  )
  @ApiOperation({ summary: 'Get active kitchen display system tickets for branch' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  @ApiResponse({ status: 200, description: 'Active tickets returned', type: [KitchenTicketDto] })
  async getActiveTickets(
    @Headers('x-tenant-id') tenantId: string,
    @Param('branchId') branchId: string,
  ): Promise<KitchenTicketDto[]> {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.kitchenService.getActiveTickets(tenantId, branchId);
  }

  @Patch('tickets/:orderId/status')
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.TENANT_ADMIN,
    UserRole.BRANCH_MANAGER,
    UserRole.KITCHEN_STAFF,
  )
  @ApiOperation({ summary: 'Update status of a kitchen display ticket' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  @ApiResponse({ status: 200, description: 'Ticket status updated successfully' })
  async updateTicketStatus(
    @Headers('x-tenant-id') tenantId: string,
    @Param('orderId') orderId: string,
    @Body() dto: UpdateTicketStatusDto,
    @CurrentUser() user: JwtPayload,
  ) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.kitchenService.updateTicketStatus(tenantId, orderId, dto, user.sub);
  }
}

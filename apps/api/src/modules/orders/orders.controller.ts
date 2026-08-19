import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderStatusDto, OrderFiltersDto } from './dto/orders.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Orders')
@ApiBearerAuth()
@ApiHeader({ name: 'x-tenant-id', required: false, description: 'Tenant ID (fallback if no JWT)' })
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  /**
   * POST /orders
   * Place a new order from cart or direct items.
   */
  @Post()
  @ApiOperation({
    summary: 'Place a new order',
    description:
      'Creates an order for the tenant. Automatically clears cart if cartSessionId provided.',
  })
  @ApiResponse({ status: 201, description: 'Order created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error or unavailable item' })
  @ApiResponse({ status: 404, description: 'Branch or menu item not found' })
  async createOrder(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Body() dto: CreateOrderDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.ordersService.createOrder(tenantId, dto, user?.sub);
  }

  /**
   * GET /orders
   * List orders with filters and pagination.
   * Customers see only their own orders.
   */
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.TENANT_ADMIN,
    UserRole.BRANCH_MANAGER,
    UserRole.KITCHEN_STAFF,
    UserRole.CUSTOMER,
  )
  @ApiOperation({
    summary: 'List orders',
    description: 'Paginated list. Customers see only their own orders.',
  })
  @ApiResponse({ status: 200, description: 'Orders list returned' })
  async listOrders(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Query() filters: OrderFiltersDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.ordersService.listOrders(tenantId, filters, user?.sub, user?.role as UserRole);
  }

  /**
   * GET /orders/:id
   * Get a specific order by ID.
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  @ApiParam({ name: 'id', description: 'Order UUID' })
  @ApiResponse({ status: 200, description: 'Order returned' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async getOrder(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.ordersService.getOrder(tenantId, id, user?.sub, user?.role as UserRole);
  }

  /**
   * PATCH /orders/:id/status
   * Update order status (kitchen/manager workflow).
   */
  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.TENANT_ADMIN,
    UserRole.BRANCH_MANAGER,
    UserRole.KITCHEN_STAFF,
    UserRole.DELIVERY_DRIVER,
  )
  @ApiOperation({
    summary: 'Update order status',
    description: 'State machine: PENDING → CONFIRMED → PREPARING → READY → DELIVERED → COMPLETED',
  })
  @ApiParam({ name: 'id', description: 'Order UUID' })
  @ApiResponse({ status: 200, description: 'Status updated' })
  @ApiResponse({ status: 400, description: 'Invalid status transition' })
  async updateStatus(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.ordersService.updateOrderStatus(tenantId, id, dto, user?.sub, user?.role as UserRole);
  }

  /**
   * DELETE /orders/:id
   * Cancel an order (customer or manager).
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER, UserRole.CUSTOMER)
  @ApiOperation({
    summary: 'Cancel an order',
    description:
      'Only allowed for PENDING or CONFIRMED orders. Customers can only cancel their own.',
  })
  @ApiParam({ name: 'id', description: 'Order UUID' })
  @ApiResponse({ status: 200, description: 'Order cancelled' })
  @ApiResponse({ status: 400, description: 'Cannot cancel in current status' })
  async cancelOrder(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.ordersService.cancelOrder(tenantId, id, user.sub, user.role as UserRole);
  }
}

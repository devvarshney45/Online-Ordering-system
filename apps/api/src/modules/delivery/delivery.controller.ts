import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Headers,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { DeliveryService } from './delivery.service';
import { AssignDriverDto, VerifyOtpDto } from './dto/delivery.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Delivery Management')
@Controller('delivery')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Patch(':orderId/assign')
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiOperation({ summary: 'Assign delivery driver to order and generate 6-digit OTP' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  @ApiResponse({ status: 200, description: 'Driver assigned and OTP generated' })
  async assignDriver(
    @Headers('x-tenant-id') tenantId: string,
    @Param('orderId') orderId: string,
    @Body() dto: AssignDriverDto,
  ) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.deliveryService.assignDriver(tenantId, orderId, dto);
  }

  @Get('my-deliveries')
  @Roles(UserRole.DELIVERY_DRIVER, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get active assigned deliveries for logged-in driver' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  @ApiResponse({ status: 200, description: 'Assigned active deliveries list' })
  async getMyDeliveries(@Headers('x-tenant-id') tenantId: string, @CurrentUser() user: JwtPayload) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.deliveryService.getDriverDeliveries(tenantId, user.sub);
  }

  @Get(':orderId/otp')
  @Public()
  @ApiOperation({ summary: 'Get active delivery OTP code for customer order tracking (public)' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  async getOtp(@Headers('x-tenant-id') tenantId: string, @Param('orderId') orderId: string) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.deliveryService.getOtpForOrder(tenantId, orderId);
  }

  @Post(':orderId/verify-otp')
  @Roles(
    UserRole.DELIVERY_DRIVER,
    UserRole.SUPER_ADMIN,
    UserRole.TENANT_ADMIN,
    UserRole.BRANCH_MANAGER,
  )
  @ApiOperation({ summary: 'Verify customer 6-digit OTP and complete delivery' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  @ApiResponse({ status: 200, description: 'OTP verified and delivery completed' })
  async verifyOtp(
    @Headers('x-tenant-id') tenantId: string,
    @Param('orderId') orderId: string,
    @Body() dto: VerifyOtpDto,
    @CurrentUser() user: JwtPayload,
  ) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.deliveryService.verifyOtpAndComplete(tenantId, orderId, user.sub, dto);
  }
}

import { Controller, Get, Post, Body, Headers, Param, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { CouponsService } from './coupons.service';
import { ValidateCouponDto } from './dto/coupons.dto';

@ApiTags('Coupons')
@Controller('coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Post('validate')
  @ApiOperation({ summary: 'Validate a coupon code and calculate discount' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  @ApiResponse({ status: 200, description: 'Coupon is valid' })
  async validate(
    @Headers('x-tenant-id') tenantId: string,
    @Body() dto: ValidateCouponDto,
  ) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.couponsService.validate(tenantId, dto.code, Number(dto.subtotal));
  }
}

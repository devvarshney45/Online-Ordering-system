import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CheckoutService } from './checkout.service';
import { ProcessCheckoutDto } from './dto/checkout.dto';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@ApiTags('Checkout')
@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post('process')
  @ApiOperation({ summary: 'Process checkout cart into an order with optional payment intent' })
  @ApiResponse({ status: 201, description: 'Checkout completed successfully' })
  @ApiResponse({ status: 400, description: 'Validation or business logic error' })
  async processCheckout(
    @Body() dto: ProcessCheckoutDto,
    @CurrentUser() user?: JwtPayload,
  ) {
    return this.checkoutService.processCheckout(dto.tenantId, dto, user?.sub);
  }
}

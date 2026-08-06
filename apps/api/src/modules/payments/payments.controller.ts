import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Headers,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import {
  CreatePaymentIntentDto,
  ConfirmPaymentDto,
  PaymentResponseDto,
  StripeWebhookDto,
} from './dto/payments.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('create-intent')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Stripe PaymentIntent for an order' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  @ApiResponse({
    status: 201,
    description: 'PaymentIntent created successfully',
    type: PaymentResponseDto,
  })
  async createPaymentIntent(
    @Headers('x-tenant-id') tenantId: string,
    @Body() dto: CreatePaymentIntentDto,
  ): Promise<PaymentResponseDto> {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.paymentsService.createPaymentIntent(tenantId, dto);
  }

  @Post('confirm')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Confirm payment for an order' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  @ApiResponse({ status: 200, description: 'Payment confirmed successfully' })
  async confirmPayment(@Headers('x-tenant-id') tenantId: string, @Body() dto: ConfirmPaymentDto) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.paymentsService.confirmPayment(tenantId, dto);
  }

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Stripe Webhook handler' })
  @ApiResponse({ status: 200, description: 'Webhook processed successfully' })
  async handleWebhook(@Body() body: StripeWebhookDto) {
    return this.paymentsService.handleWebhook(body);
  }

  @Get('order/:orderId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payment status of an order' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  @ApiResponse({ status: 200, description: 'Payment status retrieved successfully' })
  async getOrderPaymentStatus(
    @Headers('x-tenant-id') tenantId: string,
    @Param('orderId') orderId: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.paymentsService.getOrderPaymentStatus(tenantId, orderId);
  }
}

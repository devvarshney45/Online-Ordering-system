import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  @Post('charge')
  @ApiOperation({ summary: 'Initiate payment process' })
  async processPayment(@Body() body: { orderId: string; amount: number }) {
    return {
      paymentId: 'pay_mock_111',
      orderId: body.orderId,
      status: 'COMPLETED',
      transactionId: 'txn_stripe_999',
    };
  }
}

import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PosService } from './pos.service';

@ApiTags('POS Integration')
@Controller('pos')
export class PosController {
  constructor(private readonly posService: PosService) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Receive status or transaction updates from POS system webhook' })
  async handleWebhook(
    @Body() body: { orderId: string; status: string; posTransactionId?: string },
  ) {
    return this.posService.processWebhook(body);
  }
}

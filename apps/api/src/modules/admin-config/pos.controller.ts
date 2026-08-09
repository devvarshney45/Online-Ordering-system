import { Controller, Post, Body, Headers, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../common/prisma.service';
import { Logger } from '@nestjs/common';

interface PosOrderPayload {
  orderId: string;
  externalPosId?: string;
  posStatus?: string;
}

@ApiTags('POS Integration')
@Controller('pos')
export class PosController {
  private readonly logger = new Logger('PosController');

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  @Post('sync')
  @ApiOperation({ summary: 'Push order data to POS system (mock)' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  async syncToPos(@Headers('x-tenant-id') tenantId: string, @Body() body: PosOrderPayload) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id is required');
    }
    // Mock POS sync — in production this would call the real POS webhook
    this.logger.log(
      `[POS MOCK] Synced order ${body.orderId} → POS ID: ${body.externalPosId || 'auto-generated'}`,
    );
    return {
      success: true,
      orderId: body.orderId,
      externalPosId: body.externalPosId || `POS-${Date.now()}`,
      posStatus: body.posStatus || 'received',
      syncedAt: new Date().toISOString(),
      message: 'Order successfully synced to POS system (mock)',
    };
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Receive status updates from POS system' })
  async receivePosWebhook(@Body() body: { orderId: string; posStatus: string; tenantId: string }) {
    this.logger.log(
      `[POS WEBHOOK] Received status update for order ${body.orderId}: ${body.posStatus}`,
    );
    this.eventEmitter.emit('pos.status.received', body);
    return { received: true, timestamp: new Date().toISOString() };
  }

  @Post('inventory-sync')
  @ApiOperation({ summary: 'Sync inventory/availability from POS' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  async syncInventory(
    @Headers('x-tenant-id') tenantId: string,
    @Body() body: { items: Array<{ menuItemId: string; isAvailable: boolean }> },
  ) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id is required');
    }
    const results = [];
    for (const item of body.items || []) {
      try {
        await this.prisma.menuItem.updateMany({
          where: { id: item.menuItemId, tenantId },
          data: { isAvailable: item.isAvailable },
        });
        results.push({ menuItemId: item.menuItemId, updated: true });
      } catch {
        results.push({ menuItemId: item.menuItemId, updated: false });
      }
    }
    this.logger.log(
      `[POS INVENTORY SYNC] Updated ${results.filter((r) => r.updated).length}/${body.items?.length || 0} items`,
    );
    return { success: true, results, syncedAt: new Date().toISOString() };
  }
}

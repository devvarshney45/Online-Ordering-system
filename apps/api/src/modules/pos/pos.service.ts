import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

export interface PosOrderPayload {
  orderId: string;
  orderNumber: string;
  tenantId: string;
  branchId: string;
  totalAmount?: number;
}

export interface PosAdapter {
  syncOrder(payload: PosOrderPayload): Promise<{ success: boolean; posReference?: string }>;
  syncStatus(orderId: string, status: string): Promise<{ success: boolean }>;
}

@Injectable()
export class MockPosAdapter implements PosAdapter {
  private readonly logger = new Logger(MockPosAdapter.name);

  async syncOrder(payload: PosOrderPayload): Promise<{ success: boolean; posReference?: string }> {
    this.logger.log(`[POS Adapter] Syncing order ${payload.orderNumber} to POS system...`);
    return { success: true, posReference: `POS_REF_${payload.orderNumber}` };
  }

  async syncStatus(orderId: string, status: string): Promise<{ success: boolean }> {
    this.logger.log(`[POS Adapter] Syncing order ${orderId} status ${status} to POS...`);
    return { success: true };
  }
}

@Injectable()
export class PosService {
  private readonly logger = new Logger(PosService.name);

  constructor(private readonly posAdapter: MockPosAdapter) {}

  @OnEvent('order.created')
  async handleOrderCreated(payload: PosOrderPayload) {
    try {
      this.logger.log(`[POS Service] Received order.created event for ${payload.orderNumber}`);
      const result = await this.posAdapter.syncOrder(payload);
      this.logger.log(`[POS Service] POS Sync status: ${result.success ? 'SUCCESS' : 'FAILED'}`);
    } catch (error) {
      // Retry / failure isolation
      this.logger.error(`[POS Service] Failed to sync order to POS: ${(error as Error).message}`);
    }
  }

  @OnEvent('order.status.changed')
  async handleOrderStatusChanged(payload: { orderId: string; newStatus: string }) {
    try {
      await this.posAdapter.syncStatus(payload.orderId, payload.newStatus);
    } catch (error) {
      this.logger.error(`[POS Service] Failed to sync status to POS: ${(error as Error).message}`);
    }
  }

  async processWebhook(payload: { orderId: string; status: string; posTransactionId?: string }) {
    this.logger.log(
      `[POS Webhook] Received webhook update for order ${payload.orderId} -> ${payload.status}`,
    );
    return {
      received: true,
      processed: true,
      posTransactionId: payload.posTransactionId || `POS_TX_${Date.now()}`,
    };
  }
}

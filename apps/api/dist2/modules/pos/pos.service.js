'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r =
        c < 3
          ? target
          : desc === null
            ? (desc = Object.getOwnPropertyDescriptor(target, key))
            : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i]))
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function')
      return Reflect.metadata(k, v);
  };
var MockPosAdapter_1, PosService_1;
Object.defineProperty(exports, '__esModule', { value: true });
exports.PosService = exports.MockPosAdapter = void 0;
const common_1 = require('@nestjs/common');
const event_emitter_1 = require('@nestjs/event-emitter');
let MockPosAdapter = (MockPosAdapter_1 = class MockPosAdapter {
  logger = new common_1.Logger(MockPosAdapter_1.name);
  async syncOrder(payload) {
    this.logger.log(`[POS Adapter] Syncing order ${payload.orderNumber} to POS system...`);
    return { success: true, posReference: `POS_REF_${payload.orderNumber}` };
  }
  async syncStatus(orderId, status) {
    this.logger.log(`[POS Adapter] Syncing order ${orderId} status ${status} to POS...`);
    return { success: true };
  }
});
exports.MockPosAdapter = MockPosAdapter;
exports.MockPosAdapter =
  MockPosAdapter =
  MockPosAdapter_1 =
    __decorate([(0, common_1.Injectable)()], MockPosAdapter);
let PosService = (PosService_1 = class PosService {
  posAdapter;
  logger = new common_1.Logger(PosService_1.name);
  constructor(posAdapter) {
    this.posAdapter = posAdapter;
  }
  async handleOrderCreated(payload) {
    try {
      this.logger.log(`[POS Service] Received order.created event for ${payload.orderNumber}`);
      const result = await this.posAdapter.syncOrder(payload);
      this.logger.log(`[POS Service] POS Sync status: ${result.success ? 'SUCCESS' : 'FAILED'}`);
    } catch (error) {
      this.logger.error(`[POS Service] Failed to sync order to POS: ${error.message}`);
    }
  }
  async handleOrderStatusChanged(payload) {
    try {
      await this.posAdapter.syncStatus(payload.orderId, payload.newStatus);
    } catch (error) {
      this.logger.error(`[POS Service] Failed to sync status to POS: ${error.message}`);
    }
  }
  async processWebhook(payload) {
    this.logger.log(
      `[POS Webhook] Received webhook update for order ${payload.orderId} -> ${payload.status}`,
    );
    return {
      received: true,
      processed: true,
      posTransactionId: payload.posTransactionId || `POS_TX_${Date.now()}`,
    };
  }
});
exports.PosService = PosService;
__decorate(
  [
    (0, event_emitter_1.OnEvent)('order.created'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  PosService.prototype,
  'handleOrderCreated',
  null,
);
__decorate(
  [
    (0, event_emitter_1.OnEvent)('order.status.changed'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  PosService.prototype,
  'handleOrderStatusChanged',
  null,
);
exports.PosService =
  PosService =
  PosService_1 =
    __decorate(
      [(0, common_1.Injectable)(), __metadata('design:paramtypes', [MockPosAdapter])],
      PosService,
    );
//# sourceMappingURL=pos.service.js.map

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
var __param =
  (this && this.__param) ||
  function (paramIndex, decorator) {
    return function (target, key) {
      decorator(target, key, paramIndex);
    };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.PosController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const event_emitter_1 = require('@nestjs/event-emitter');
const prisma_service_1 = require('../../common/prisma.service');
const common_2 = require('@nestjs/common');
let PosController = class PosController {
  prisma;
  eventEmitter;
  logger = new common_2.Logger('PosController');
  constructor(prisma, eventEmitter) {
    this.prisma = prisma;
    this.eventEmitter = eventEmitter;
  }
  async syncToPos(tenantId, body) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id is required');
    }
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
  async receivePosWebhook(body) {
    this.logger.log(
      `[POS WEBHOOK] Received status update for order ${body.orderId}: ${body.posStatus}`,
    );
    this.eventEmitter.emit('pos.status.received', body);
    return { received: true, timestamp: new Date().toISOString() };
  }
  async syncInventory(tenantId, body) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id is required');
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
};
exports.PosController = PosController;
__decorate(
  [
    (0, common_1.Post)('sync'),
    (0, swagger_1.ApiOperation)({ summary: 'Push order data to POS system (mock)' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  PosController.prototype,
  'syncToPos',
  null,
);
__decorate(
  [
    (0, common_1.Post)('webhook'),
    (0, swagger_1.ApiOperation)({ summary: 'Receive status updates from POS system' }),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  PosController.prototype,
  'receivePosWebhook',
  null,
);
__decorate(
  [
    (0, common_1.Post)('inventory-sync'),
    (0, swagger_1.ApiOperation)({ summary: 'Sync inventory/availability from POS' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  PosController.prototype,
  'syncInventory',
  null,
);
exports.PosController = PosController = __decorate(
  [
    (0, swagger_1.ApiTags)('POS Integration'),
    (0, common_1.Controller)('pos'),
    __metadata('design:paramtypes', [
      prisma_service_1.PrismaService,
      event_emitter_1.EventEmitter2,
    ]),
  ],
  PosController,
);
//# sourceMappingURL=pos.controller.js.map

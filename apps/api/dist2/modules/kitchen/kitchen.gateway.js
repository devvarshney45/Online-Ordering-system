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
var KitchenGateway_1;
Object.defineProperty(exports, '__esModule', { value: true });
exports.KitchenGateway = void 0;
const websockets_1 = require('@nestjs/websockets');
const socket_io_1 = require('socket.io');
const common_1 = require('@nestjs/common');
const event_emitter_1 = require('@nestjs/event-emitter');
const kitchen_service_1 = require('./kitchen.service');
let KitchenGateway = (KitchenGateway_1 = class KitchenGateway {
  kitchenService;
  logger = new common_1.Logger(KitchenGateway_1.name);
  server;
  constructor(kitchenService) {
    this.kitchenService = kitchenService;
  }
  handleConnection(client) {
    this.logger.log(`KDS Client connected: ${client.id}`);
  }
  handleDisconnect(client) {
    this.logger.log(`KDS Client disconnected: ${client.id}`);
  }
  handleJoinBranch(client, payload) {
    if (!payload?.branchId) {
      return { status: 'error', message: 'branchId is required' };
    }
    const room = `branch:${payload.branchId}`;
    client.join(room);
    this.logger.log(`Socket ${client.id} joined KDS room: ${room}`);
    return { status: 'ok', room, branchId: payload.branchId };
  }
  handleLeaveBranch(client, payload) {
    if (payload?.branchId) {
      const room = `branch:${payload.branchId}`;
      client.leave(room);
      this.logger.log(`Socket ${client.id} left KDS room: ${room}`);
    }
    return { status: 'ok' };
  }
  async handleUpdateStatus(client, payload) {
    try {
      const updated = await this.kitchenService.updateTicketStatus(
        payload.tenantId,
        payload.orderId,
        { status: payload.status, note: payload.note },
      );
      const room = `branch:${payload.branchId}`;
      this.server.to(room).emit('order_status_changed', {
        orderId: payload.orderId,
        status: payload.status,
        orderNumber: updated.orderNumber,
        timestamp: new Date(),
      });
      return { status: 'ok', data: updated };
    } catch (err) {
      this.logger.error(`Failed to update status from WebSocket: ${err.message}`);
      return { status: 'error', message: err.message };
    }
  }
  handleOrderCreatedEvent(payload) {
    this.logger.log(`Domain Event order.created received for order ${payload.orderNumber}`);
    if (payload.branchId) {
      this.server.to(`branch:${payload.branchId}`).emit('order_created', payload);
    } else {
      this.server.emit('order_created', payload);
    }
  }
  handleOrderStatusChangedEvent(payload) {
    this.logger.log(
      `Domain Event order.status.changed: ${payload.orderId} (${payload.previousStatus} -> ${payload.newStatus})`,
    );
    if (payload.branchId) {
      this.server.to(`branch:${payload.branchId}`).emit('order_status_changed', payload);
    } else {
      this.server.emit('order_status_changed', payload);
    }
  }
});
exports.KitchenGateway = KitchenGateway;
__decorate(
  [(0, websockets_1.WebSocketServer)(), __metadata('design:type', socket_io_1.Server)],
  KitchenGateway.prototype,
  'server',
  void 0,
);
__decorate(
  [
    (0, websockets_1.SubscribeMessage)('join_branch'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [socket_io_1.Socket, Object]),
    __metadata('design:returntype', void 0),
  ],
  KitchenGateway.prototype,
  'handleJoinBranch',
  null,
);
__decorate(
  [
    (0, websockets_1.SubscribeMessage)('leave_branch'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [socket_io_1.Socket, Object]),
    __metadata('design:returntype', void 0),
  ],
  KitchenGateway.prototype,
  'handleLeaveBranch',
  null,
);
__decorate(
  [
    (0, websockets_1.SubscribeMessage)('update_order_status'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [socket_io_1.Socket, Object]),
    __metadata('design:returntype', Promise),
  ],
  KitchenGateway.prototype,
  'handleUpdateStatus',
  null,
);
__decorate(
  [
    (0, event_emitter_1.OnEvent)('order.created'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', void 0),
  ],
  KitchenGateway.prototype,
  'handleOrderCreatedEvent',
  null,
);
__decorate(
  [
    (0, event_emitter_1.OnEvent)('order.status.changed'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', void 0),
  ],
  KitchenGateway.prototype,
  'handleOrderStatusChangedEvent',
  null,
);
exports.KitchenGateway =
  KitchenGateway =
  KitchenGateway_1 =
    __decorate(
      [
        (0, websockets_1.WebSocketGateway)({
          cors: { origin: '*' },
          namespace: '/kitchen',
        }),
        __metadata('design:paramtypes', [kitchen_service_1.KitchenService]),
      ],
      KitchenGateway,
    );
//# sourceMappingURL=kitchen.gateway.js.map

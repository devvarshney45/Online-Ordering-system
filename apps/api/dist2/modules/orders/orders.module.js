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
Object.defineProperty(exports, '__esModule', { value: true });
exports.OrdersModule = void 0;
const common_1 = require('@nestjs/common');
const orders_controller_1 = require('./orders.controller');
const orders_service_1 = require('./orders.service');
const orders_repository_1 = require('./orders.repository');
const cart_module_1 = require('../cart/cart.module');
const qr_codes_module_1 = require('../qr-codes/qr-codes.module');
const admin_config_module_1 = require('../admin-config/admin-config.module');
const prisma_service_1 = require('../../common/prisma.service');
let OrdersModule = class OrdersModule {};
exports.OrdersModule = OrdersModule;
exports.OrdersModule = OrdersModule = __decorate(
  [
    (0, common_1.Module)({
      imports: [
        cart_module_1.CartModule,
        qr_codes_module_1.QrCodesModule,
        admin_config_module_1.AdminConfigModule,
      ],
      controllers: [orders_controller_1.OrdersController],
      providers: [
        orders_service_1.OrdersService,
        orders_repository_1.OrdersRepository,
        prisma_service_1.PrismaService,
      ],
      exports: [orders_service_1.OrdersService, orders_repository_1.OrdersRepository],
    }),
  ],
  OrdersModule,
);
//# sourceMappingURL=orders.module.js.map

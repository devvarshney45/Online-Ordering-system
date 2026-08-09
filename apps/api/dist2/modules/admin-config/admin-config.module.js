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
exports.AdminConfigModule = void 0;
const common_1 = require('@nestjs/common');
const admin_config_controller_1 = require('./admin-config.controller');
const admin_config_service_1 = require('./admin-config.service');
const pos_controller_1 = require('./pos.controller');
const prisma_service_1 = require('../../common/prisma.service');
let AdminConfigModule = class AdminConfigModule {};
exports.AdminConfigModule = AdminConfigModule;
exports.AdminConfigModule = AdminConfigModule = __decorate(
  [
    (0, common_1.Module)({
      controllers: [
        admin_config_controller_1.AdminConfigController,
        pos_controller_1.PosController,
      ],
      providers: [admin_config_service_1.AdminConfigService, prisma_service_1.PrismaService],
      exports: [admin_config_service_1.AdminConfigService],
    }),
  ],
  AdminConfigModule,
);
//# sourceMappingURL=admin-config.module.js.map

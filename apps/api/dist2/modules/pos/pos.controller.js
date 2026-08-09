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
const pos_service_1 = require('./pos.service');
let PosController = class PosController {
  posService;
  constructor(posService) {
    this.posService = posService;
  }
  async handleWebhook(body) {
    return this.posService.processWebhook(body);
  }
};
exports.PosController = PosController;
__decorate(
  [
    (0, common_1.Post)('webhook'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
      summary: 'Receive status or transaction updates from POS system webhook',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  PosController.prototype,
  'handleWebhook',
  null,
);
exports.PosController = PosController = __decorate(
  [
    (0, swagger_1.ApiTags)('POS Integration'),
    (0, common_1.Controller)('pos'),
    __metadata('design:paramtypes', [pos_service_1.PosService]),
  ],
  PosController,
);
//# sourceMappingURL=pos.controller.js.map

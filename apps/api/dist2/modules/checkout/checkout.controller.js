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
exports.CheckoutController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const checkout_service_1 = require('./checkout.service');
const checkout_dto_1 = require('./dto/checkout.dto');
const current_user_decorator_1 = require('../../common/decorators/current-user.decorator');
let CheckoutController = class CheckoutController {
  checkoutService;
  constructor(checkoutService) {
    this.checkoutService = checkoutService;
  }
  async processCheckout(dto, user) {
    return this.checkoutService.processCheckout(dto.tenantId, dto, user?.sub);
  }
};
exports.CheckoutController = CheckoutController;
__decorate(
  [
    (0, common_1.Post)('process'),
    (0, swagger_1.ApiOperation)({
      summary: 'Process checkout cart into an order with optional payment intent',
    }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Checkout completed successfully' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Validation or business logic error' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [checkout_dto_1.ProcessCheckoutDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  CheckoutController.prototype,
  'processCheckout',
  null,
);
exports.CheckoutController = CheckoutController = __decorate(
  [
    (0, swagger_1.ApiTags)('Checkout'),
    (0, common_1.Controller)('checkout'),
    __metadata('design:paramtypes', [checkout_service_1.CheckoutService]),
  ],
  CheckoutController,
);
//# sourceMappingURL=checkout.controller.js.map

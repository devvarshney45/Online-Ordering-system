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
exports.PaymentsController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const payments_service_1 = require('./payments.service');
const payments_dto_1 = require('./dto/payments.dto');
const jwt_auth_guard_1 = require('../../common/guards/jwt-auth.guard');
let PaymentsController = class PaymentsController {
  paymentsService;
  constructor(paymentsService) {
    this.paymentsService = paymentsService;
  }
  async createPaymentIntent(tenantId, dto) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.paymentsService.createPaymentIntent(tenantId, dto);
  }
  async confirmPayment(tenantId, dto) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.paymentsService.confirmPayment(tenantId, dto);
  }
  async handleWebhook(body) {
    return this.paymentsService.handleWebhook(body);
  }
  async getOrderPaymentStatus(tenantId, orderId) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.paymentsService.getOrderPaymentStatus(tenantId, orderId);
  }
};
exports.PaymentsController = PaymentsController;
__decorate(
  [
    (0, common_1.Post)('create-intent'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create Stripe PaymentIntent for an order' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' }),
    (0, swagger_1.ApiResponse)({
      status: 201,
      description: 'PaymentIntent created successfully',
      type: payments_dto_1.PaymentResponseDto,
    }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, payments_dto_1.CreatePaymentIntentDto]),
    __metadata('design:returntype', Promise),
  ],
  PaymentsController.prototype,
  'createPaymentIntent',
  null,
);
__decorate(
  [
    (0, common_1.Post)('confirm'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Confirm payment for an order' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment confirmed successfully' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, payments_dto_1.ConfirmPaymentDto]),
    __metadata('design:returntype', Promise),
  ],
  PaymentsController.prototype,
  'confirmPayment',
  null,
);
__decorate(
  [
    (0, common_1.Post)('webhook'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Stripe Webhook handler' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Webhook processed successfully' }),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [payments_dto_1.StripeWebhookDto]),
    __metadata('design:returntype', Promise),
  ],
  PaymentsController.prototype,
  'handleWebhook',
  null,
);
__decorate(
  [
    (0, common_1.Get)('order/:orderId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get payment status of an order' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' }),
    (0, swagger_1.ApiResponse)({
      status: 200,
      description: 'Payment status retrieved successfully',
    }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('orderId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  PaymentsController.prototype,
  'getOrderPaymentStatus',
  null,
);
exports.PaymentsController = PaymentsController = __decorate(
  [
    (0, swagger_1.ApiTags)('Payments'),
    (0, common_1.Controller)('payments'),
    __metadata('design:paramtypes', [payments_service_1.PaymentsService]),
  ],
  PaymentsController,
);
//# sourceMappingURL=payments.controller.js.map

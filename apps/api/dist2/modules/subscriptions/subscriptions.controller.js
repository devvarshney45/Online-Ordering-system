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
exports.SubscriptionsController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const subscriptions_service_1 = require('./subscriptions.service');
const jwt_auth_guard_1 = require('../../common/guards/jwt-auth.guard');
const roles_guard_1 = require('../../common/guards/roles.guard');
const public_decorator_1 = require('../../common/decorators/public.decorator');
let SubscriptionsController = class SubscriptionsController {
  subscriptionsService;
  constructor(subscriptionsService) {
    this.subscriptionsService = subscriptionsService;
  }
  async getSubscription(tenantId) {
    return this.subscriptionsService.getSubscription(tenantId);
  }
  async updatePlan(tenantId, body) {
    return this.subscriptionsService.updateSubscriptionPlan(tenantId, body.planName);
  }
};
exports.SubscriptionsController = SubscriptionsController;
__decorate(
  [
    (0, common_1.Get)('my-plan'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get current tenant subscription plan' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  SubscriptionsController.prototype,
  'getSubscription',
  null,
);
__decorate(
  [
    (0, common_1.Patch)('change-plan'),
    (0, swagger_1.ApiOperation)({ summary: 'Upgrade or downgrade subscription plan' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  SubscriptionsController.prototype,
  'updatePlan',
  null,
);
exports.SubscriptionsController = SubscriptionsController = __decorate(
  [
    (0, swagger_1.ApiTags)('SaaS Subscription Management'),
    (0, common_1.Controller)('subscriptions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata('design:paramtypes', [subscriptions_service_1.SubscriptionsService]),
  ],
  SubscriptionsController,
);
//# sourceMappingURL=subscriptions.controller.js.map

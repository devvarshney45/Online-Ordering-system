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
exports.DeliveryController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const delivery_service_1 = require('./delivery.service');
const delivery_dto_1 = require('./dto/delivery.dto');
const jwt_auth_guard_1 = require('../../common/guards/jwt-auth.guard');
const roles_guard_1 = require('../../common/guards/roles.guard');
const roles_decorator_1 = require('../../common/decorators/roles.decorator');
const current_user_decorator_1 = require('../../common/decorators/current-user.decorator');
const public_decorator_1 = require('../../common/decorators/public.decorator');
const client_1 = require('@prisma/client');
let DeliveryController = class DeliveryController {
  deliveryService;
  constructor(deliveryService) {
    this.deliveryService = deliveryService;
  }
  async assignDriver(tenantId, orderId, dto) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.deliveryService.assignDriver(tenantId, orderId, dto);
  }
  async getMyDeliveries(tenantId, user) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.deliveryService.getDriverDeliveries(tenantId, user.sub);
  }
  async getOtp(tenantId, orderId) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.deliveryService.getOtpForOrder(tenantId, orderId);
  }
  async verifyOtp(tenantId, orderId, dto, user) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.deliveryService.verifyOtpAndComplete(tenantId, orderId, user.sub, dto);
  }
};
exports.DeliveryController = DeliveryController;
__decorate(
  [
    (0, common_1.Patch)(':orderId/assign'),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiOperation)({
      summary: 'Assign delivery driver to order and generate 6-digit OTP',
    }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Driver assigned and OTP generated' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, delivery_dto_1.AssignDriverDto]),
    __metadata('design:returntype', Promise),
  ],
  DeliveryController.prototype,
  'assignDriver',
  null,
);
__decorate(
  [
    (0, common_1.Get)('my-deliveries'),
    (0, roles_decorator_1.Roles)(client_1.UserRole.DELIVERY_DRIVER, client_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Get active assigned deliveries for logged-in driver' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Assigned active deliveries list' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  DeliveryController.prototype,
  'getMyDeliveries',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':orderId/otp'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({
      summary: 'Get active delivery OTP code for customer order tracking (public)',
    }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('orderId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  DeliveryController.prototype,
  'getOtp',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':orderId/verify-otp'),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.DELIVERY_DRIVER,
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiOperation)({ summary: 'Verify customer 6-digit OTP and complete delivery' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'OTP verified and delivery completed' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, delivery_dto_1.VerifyOtpDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  DeliveryController.prototype,
  'verifyOtp',
  null,
);
exports.DeliveryController = DeliveryController = __decorate(
  [
    (0, swagger_1.ApiTags)('Delivery Management'),
    (0, common_1.Controller)('delivery'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata('design:paramtypes', [delivery_service_1.DeliveryService]),
  ],
  DeliveryController,
);
//# sourceMappingURL=delivery.controller.js.map

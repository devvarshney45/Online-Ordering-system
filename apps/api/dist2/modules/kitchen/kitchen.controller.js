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
exports.KitchenController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const kitchen_service_1 = require('./kitchen.service');
const kitchen_dto_1 = require('./dto/kitchen.dto');
const jwt_auth_guard_1 = require('../../common/guards/jwt-auth.guard');
const roles_guard_1 = require('../../common/guards/roles.guard');
const roles_decorator_1 = require('../../common/decorators/roles.decorator');
const current_user_decorator_1 = require('../../common/decorators/current-user.decorator');
const client_1 = require('@prisma/client');
let KitchenController = class KitchenController {
  kitchenService;
  constructor(kitchenService) {
    this.kitchenService = kitchenService;
  }
  async getActiveTickets(tenantId, branchId) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.kitchenService.getActiveTickets(tenantId, branchId);
  }
  async updateTicketStatus(tenantId, orderId, dto, user) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.kitchenService.updateTicketStatus(tenantId, orderId, dto, user.sub);
  }
};
exports.KitchenController = KitchenController;
__decorate(
  [
    (0, common_1.Get)('tickets/:branchId'),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
      client_1.UserRole.KITCHEN_STAFF,
    ),
    (0, swagger_1.ApiOperation)({
      summary: 'Get active kitchen display system tickets for branch',
    }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' }),
    (0, swagger_1.ApiResponse)({
      status: 200,
      description: 'Active tickets returned',
      type: [kitchen_dto_1.KitchenTicketDto],
    }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('branchId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  KitchenController.prototype,
  'getActiveTickets',
  null,
);
__decorate(
  [
    (0, common_1.Patch)('tickets/:orderId/status'),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
      client_1.UserRole.KITCHEN_STAFF,
    ),
    (0, swagger_1.ApiOperation)({ summary: 'Update status of a kitchen display ticket' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Ticket status updated successfully' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('orderId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, kitchen_dto_1.UpdateTicketStatusDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  KitchenController.prototype,
  'updateTicketStatus',
  null,
);
exports.KitchenController = KitchenController = __decorate(
  [
    (0, swagger_1.ApiTags)('Kitchen Display System'),
    (0, common_1.Controller)('kitchen'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata('design:paramtypes', [kitchen_service_1.KitchenService]),
  ],
  KitchenController,
);
//# sourceMappingURL=kitchen.controller.js.map

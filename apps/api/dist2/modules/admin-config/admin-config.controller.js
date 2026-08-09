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
exports.AdminConfigController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const admin_config_service_1 = require('./admin-config.service');
const jwt_auth_guard_1 = require('../../common/guards/jwt-auth.guard');
const roles_guard_1 = require('../../common/guards/roles.guard');
const roles_decorator_1 = require('../../common/decorators/roles.decorator');
const current_user_decorator_1 = require('../../common/decorators/current-user.decorator');
const client_1 = require('@prisma/client');
let AdminConfigController = class AdminConfigController {
  adminConfigService;
  constructor(adminConfigService) {
    this.adminConfigService = adminConfigService;
  }
  async getConfig(tenantId) {
    return this.adminConfigService.getConfig(tenantId || 'demo-gourmet');
  }
  async updateConfig(tenantId = 'demo-gourmet', body, user) {
    const updated = this.adminConfigService.updateConfig(tenantId, body, user.sub);
    return { message: 'Configuration updated successfully', config: updated };
  }
  async getAuditLogs(tenantId = 'demo-gourmet', limit) {
    return this.adminConfigService.getAuditLogs(tenantId, limit ? Number(limit) : 50);
  }
  async getGatewayConfig(tenantId = 'demo-gourmet') {
    return this.adminConfigService.getGatewayConfig(tenantId);
  }
  async setGatewayConfig(tenantId = 'demo-gourmet', body, user) {
    return this.adminConfigService.setGatewayConfig(tenantId, body, user.sub);
  }
};
exports.AdminConfigController = AdminConfigController;
__decorate(
  [
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get global SaaS system & tenant configurations' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: false }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  AdminConfigController.prototype,
  'getConfig',
  null,
);
__decorate(
  [
    (0, common_1.Patch)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update global SaaS & tenant settings' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: false }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  AdminConfigController.prototype,
  'updateConfig',
  null,
);
__decorate(
  [
    (0, common_1.Get)('audit-logs'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.SUPER_ADMIN, client_1.UserRole.TENANT_ADMIN),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Platform Administrator view of tenant audit logs' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Number]),
    __metadata('design:returntype', Promise),
  ],
  AdminConfigController.prototype,
  'getAuditLogs',
  null,
);
__decorate(
  [
    (0, common_1.Get)('gateway'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.SUPER_ADMIN, client_1.UserRole.TENANT_ADMIN),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
      summary: 'Get tenant payment & notification gateway configuration status (masked)',
    }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  AdminConfigController.prototype,
  'getGatewayConfig',
  null,
);
__decorate(
  [
    (0, common_1.Post)('gateway'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.UserRole.SUPER_ADMIN, client_1.UserRole.TENANT_ADMIN),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
      summary: 'Configure tenant-level payment and notification gateway API keys (encrypted)',
    }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  AdminConfigController.prototype,
  'setGatewayConfig',
  null,
);
exports.AdminConfigController = AdminConfigController = __decorate(
  [
    (0, swagger_1.ApiTags)('Admin Configuration'),
    (0, common_1.Controller)('admin-config'),
    __metadata('design:paramtypes', [admin_config_service_1.AdminConfigService]),
  ],
  AdminConfigController,
);
//# sourceMappingURL=admin-config.controller.js.map

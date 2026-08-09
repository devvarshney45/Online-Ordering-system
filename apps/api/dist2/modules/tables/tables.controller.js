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
exports.TablesController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const tables_service_1 = require('./tables.service');
const jwt_auth_guard_1 = require('../../common/guards/jwt-auth.guard');
const roles_guard_1 = require('../../common/guards/roles.guard');
const public_decorator_1 = require('../../common/decorators/public.decorator');
let TablesController = class TablesController {
  tablesService;
  constructor(tablesService) {
    this.tablesService = tablesService;
  }
  async getTables(tenantId, branchId) {
    return this.tablesService.getBranchTables(tenantId || 'demo-gourmet', branchId);
  }
  async createTable(tenantId, branchId, body) {
    return this.tablesService.createTable(tenantId || 'demo-gourmet', branchId, body);
  }
  async updateStatus(tenantId, tableId, body) {
    return this.tablesService.updateTableStatus(tenantId || 'demo-gourmet', tableId, body.status);
  }
  async getReservations(tenantId, branchId) {
    return this.tablesService.getReservations(tenantId || 'demo-gourmet', branchId);
  }
  async createReservation(tenantId, branchId, body) {
    return this.tablesService.createReservation(tenantId || 'demo-gourmet', branchId, body);
  }
};
exports.TablesController = TablesController;
__decorate(
  [
    (0, common_1.Get)('branch/:branchId'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get tables for branch' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('branchId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  TablesController.prototype,
  'getTables',
  null,
);
__decorate(
  [
    (0, common_1.Post)('branch/:branchId'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create restaurant table' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('branchId')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  TablesController.prototype,
  'createTable',
  null,
);
__decorate(
  [
    (0, common_1.Patch)(':tableId/status'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update table status' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('tableId')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  TablesController.prototype,
  'updateStatus',
  null,
);
__decorate(
  [
    (0, common_1.Get)('reservations/branch/:branchId'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get table reservations' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('branchId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  TablesController.prototype,
  'getReservations',
  null,
);
__decorate(
  [
    (0, common_1.Post)('reservations/branch/:branchId'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create table reservation' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('branchId')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  TablesController.prototype,
  'createReservation',
  null,
);
exports.TablesController = TablesController = __decorate(
  [
    (0, swagger_1.ApiTags)('Tables & Reservations'),
    (0, common_1.Controller)('tables'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata('design:paramtypes', [tables_service_1.TablesService]),
  ],
  TablesController,
);
//# sourceMappingURL=tables.controller.js.map

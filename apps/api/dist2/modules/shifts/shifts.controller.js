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
exports.ShiftsController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const shifts_service_1 = require('./shifts.service');
const jwt_auth_guard_1 = require('../../common/guards/jwt-auth.guard');
const roles_guard_1 = require('../../common/guards/roles.guard');
const public_decorator_1 = require('../../common/decorators/public.decorator');
let ShiftsController = class ShiftsController {
  shiftsService;
  constructor(shiftsService) {
    this.shiftsService = shiftsService;
  }
  async clockIn(tenantId, body) {
    return this.shiftsService.clockIn(
      tenantId || 'demo-gourmet',
      body.branchId,
      body.userId,
      body.userName,
    );
  }
  async clockOut(tenantId, shiftId, body) {
    return this.shiftsService.clockOut(tenantId || 'demo-gourmet', shiftId, body.notes);
  }
  async getActiveShifts(tenantId, branchId) {
    return this.shiftsService.getActiveShifts(tenantId || 'demo-gourmet', branchId);
  }
  async openCashDrawer(tenantId, body) {
    return this.shiftsService.openCashDrawer(
      tenantId || 'demo-gourmet',
      body.branchId,
      body.cashierId,
      body.cashierName,
      body.floatAmount,
    );
  }
  async closeCashDrawer(tenantId, id, body) {
    return this.shiftsService.closeCashDrawer(
      tenantId || 'demo-gourmet',
      id,
      body.actualCash,
      body.expectedCash,
      body.notes,
    );
  }
};
exports.ShiftsController = ShiftsController;
__decorate(
  [
    (0, common_1.Post)('clock-in'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Employee clock in' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  ShiftsController.prototype,
  'clockIn',
  null,
);
__decorate(
  [
    (0, common_1.Patch)(':shiftId/clock-out'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Employee clock out' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('shiftId')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  ShiftsController.prototype,
  'clockOut',
  null,
);
__decorate(
  [
    (0, common_1.Get)('active/branch/:branchId'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get active employee shifts' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('branchId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  ShiftsController.prototype,
  'getActiveShifts',
  null,
);
__decorate(
  [
    (0, common_1.Post)('cash-drawer/open'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Open cash drawer for shift' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  ShiftsController.prototype,
  'openCashDrawer',
  null,
);
__decorate(
  [
    (0, common_1.Patch)('cash-drawer/:id/close'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Close cash drawer & reconcile' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  ShiftsController.prototype,
  'closeCashDrawer',
  null,
);
exports.ShiftsController = ShiftsController = __decorate(
  [
    (0, swagger_1.ApiTags)('Employee Shifts & Cash Drawer'),
    (0, common_1.Controller)('shifts'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata('design:paramtypes', [shifts_service_1.ShiftsService]),
  ],
  ShiftsController,
);
//# sourceMappingURL=shifts.controller.js.map

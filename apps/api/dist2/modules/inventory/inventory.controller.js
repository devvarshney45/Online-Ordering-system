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
exports.InventoryController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const inventory_service_1 = require('./inventory.service');
const jwt_auth_guard_1 = require('../../common/guards/jwt-auth.guard');
const roles_guard_1 = require('../../common/guards/roles.guard');
const public_decorator_1 = require('../../common/decorators/public.decorator');
let InventoryController = class InventoryController {
  inventoryService;
  constructor(inventoryService) {
    this.inventoryService = inventoryService;
  }
  async getInventory(tenantId, branchId) {
    return this.inventoryService.getInventory(tenantId || 'demo-gourmet', branchId);
  }
  async createItem(tenantId, branchId, body) {
    return this.inventoryService.createInventoryItem(tenantId || 'demo-gourmet', branchId, body);
  }
  async updateStock(tenantId, itemId, body) {
    return this.inventoryService.updateStock(tenantId || 'demo-gourmet', itemId, body.quantity);
  }
  async getSuppliers(tenantId) {
    return this.inventoryService.getSuppliers(tenantId || 'demo-gourmet');
  }
  async createSupplier(tenantId, body) {
    return this.inventoryService.createSupplier(tenantId || 'demo-gourmet', body);
  }
  async getPurchaseOrders(tenantId, branchId) {
    return this.inventoryService.getPurchaseOrders(tenantId || 'demo-gourmet', branchId);
  }
  async createPurchaseOrder(tenantId, branchId, body) {
    return this.inventoryService.createPurchaseOrder(tenantId || 'demo-gourmet', branchId, body);
  }
};
exports.InventoryController = InventoryController;
__decorate(
  [
    (0, common_1.Get)('branch/:branchId'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get stock inventory' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('branchId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  InventoryController.prototype,
  'getInventory',
  null,
);
__decorate(
  [
    (0, common_1.Post)('branch/:branchId'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Add inventory item' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('branchId')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  InventoryController.prototype,
  'createItem',
  null,
);
__decorate(
  [
    (0, common_1.Patch)(':itemId/stock'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update item stock level' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('itemId')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  InventoryController.prototype,
  'updateStock',
  null,
);
__decorate(
  [
    (0, common_1.Get)('suppliers'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get suppliers' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  InventoryController.prototype,
  'getSuppliers',
  null,
);
__decorate(
  [
    (0, common_1.Post)('suppliers'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create supplier' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  InventoryController.prototype,
  'createSupplier',
  null,
);
__decorate(
  [
    (0, common_1.Get)('purchase-orders/branch/:branchId'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get purchase orders' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('branchId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  InventoryController.prototype,
  'getPurchaseOrders',
  null,
);
__decorate(
  [
    (0, common_1.Post)('purchase-orders/branch/:branchId'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create purchase order' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('branchId')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  InventoryController.prototype,
  'createPurchaseOrder',
  null,
);
exports.InventoryController = InventoryController = __decorate(
  [
    (0, swagger_1.ApiTags)('Inventory Management'),
    (0, common_1.Controller)('inventory'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata('design:paramtypes', [inventory_service_1.InventoryService]),
  ],
  InventoryController,
);
//# sourceMappingURL=inventory.controller.js.map

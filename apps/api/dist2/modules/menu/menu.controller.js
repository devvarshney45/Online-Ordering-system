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
exports.MenuController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const menu_service_1 = require('./menu.service');
const menu_dto_1 = require('./dto/menu.dto');
const jwt_auth_guard_1 = require('../../common/guards/jwt-auth.guard');
const roles_guard_1 = require('../../common/guards/roles.guard');
const roles_decorator_1 = require('../../common/decorators/roles.decorator');
const current_user_decorator_1 = require('../../common/decorators/current-user.decorator');
const client_1 = require('@prisma/client');
let MenuController = class MenuController {
  menuService;
  constructor(menuService) {
    this.menuService = menuService;
  }
  async createCategory(user, dto) {
    return this.menuService.createCategory(user.tenantId, dto);
  }
  async getCategories(tenantHeader, user) {
    const tenantId = this.menuService.validateTenantContext(tenantHeader, user?.tenantId);
    return this.menuService.getCategories(tenantId, user?.role);
  }
  async getCategoryById(id, tenantHeader, user) {
    const tenantId = this.menuService.validateTenantContext(tenantHeader, user?.tenantId);
    return this.menuService.getCategoryById(tenantId, id);
  }
  async reorderCategories(user, dto) {
    return this.menuService.reorderCategories(user.tenantId, dto);
  }
  async updateCategory(user, id, dto) {
    return this.menuService.updateCategory(user.tenantId, id, dto);
  }
  async deleteCategory(user, id) {
    return this.menuService.deleteCategory(user.tenantId, id);
  }
  async createMenuItem(user, dto) {
    return this.menuService.createMenuItem(user.tenantId, dto);
  }
  async getMenuItems(query, tenantHeader, user) {
    const tenantId = this.menuService.validateTenantContext(tenantHeader, user?.tenantId);
    return this.menuService.getMenuItems(tenantId, query, user?.role);
  }
  async getMenuItemById(id, tenantHeader, user) {
    const tenantId = this.menuService.validateTenantContext(tenantHeader, user?.tenantId);
    return this.menuService.getMenuItemById(tenantId, id);
  }
  async updateAvailability(user, id, dto) {
    return this.menuService.updateAvailability(user.tenantId, id, dto.isAvailable);
  }
  async updateMenuItem(user, id, dto) {
    return this.menuService.updateMenuItem(user.tenantId, id, dto);
  }
  async deleteMenuItem(user, id) {
    return this.menuService.deleteMenuItem(user.tenantId, id);
  }
  async createOptionGroup(user, itemId, dto) {
    return this.menuService.createOptionGroup(user.tenantId, itemId, dto);
  }
  async updateOptionGroup(user, id, dto) {
    return this.menuService.updateOptionGroup(user.tenantId, id, dto);
  }
  async deleteOptionGroup(user, id) {
    return this.menuService.deleteOptionGroup(user.tenantId, id);
  }
  async createOption(user, groupId, dto) {
    return this.menuService.createOption(user.tenantId, groupId, dto);
  }
  async updateOption(user, id, dto) {
    return this.menuService.updateOption(user.tenantId, id, dto);
  }
  async deleteOption(user, id) {
    return this.menuService.deleteOption(user.tenantId, id);
  }
};
exports.MenuController = MenuController;
__decorate(
  [
    (0, common_1.Post)('categories'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new menu category' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Category created' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, menu_dto_1.CreateCategoryDto]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'createCategory',
  null,
);
__decorate(
  [
    (0, common_1.Get)('categories'),
    (0, swagger_1.ApiOperation)({ summary: 'List all menu categories for a tenant' }),
    (0, swagger_1.ApiHeader)({
      name: 'x-tenant-id',
      required: false,
      description: 'Tenant UUID for public storefront queries',
    }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'getCategories',
  null,
);
__decorate(
  [
    (0, common_1.Get)('categories/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get category details by ID' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: false }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('x-tenant-id')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'getCategoryById',
  null,
);
__decorate(
  [
    (0, common_1.Patch)('categories/reorder'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Reorder categories display priority' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, menu_dto_1.ReorderCategoriesDto]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'reorderCategories',
  null,
);
__decorate(
  [
    (0, common_1.Patch)('categories/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update category details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String, menu_dto_1.UpdateCategoryDto]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'updateCategory',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('categories/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Soft-delete a category' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'deleteCategory',
  null,
);
__decorate(
  [
    (0, common_1.Post)('items'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new menu item' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Menu item created' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, menu_dto_1.CreateMenuItemDto]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'createMenuItem',
  null,
);
__decorate(
  [
    (0, common_1.Get)('items'),
    (0, swagger_1.ApiOperation)({ summary: 'List menu items with pagination and filtering' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: false }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Headers)('x-tenant-id')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [menu_dto_1.QueryMenuItemDto, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'getMenuItems',
  null,
);
__decorate(
  [
    (0, common_1.Get)('items/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get menu item by ID' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: false }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('x-tenant-id')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'getMenuItemById',
  null,
);
__decorate(
  [
    (0, common_1.Patch)('items/:id/availability'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
      client_1.UserRole.KITCHEN_STAFF,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Toggle item availability status' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String, menu_dto_1.UpdateAvailabilityDto]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'updateAvailability',
  null,
);
__decorate(
  [
    (0, common_1.Patch)('items/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update menu item details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String, menu_dto_1.UpdateMenuItemDto]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'updateMenuItem',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('items/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Soft-delete menu item' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'deleteMenuItem',
  null,
);
__decorate(
  [
    (0, common_1.Post)('items/:itemId/option-groups'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create option group for a menu item' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('itemId')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String, menu_dto_1.CreateOptionGroupDto]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'createOptionGroup',
  null,
);
__decorate(
  [
    (0, common_1.Patch)('option-groups/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update option group' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String, menu_dto_1.UpdateOptionGroupDto]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'updateOptionGroup',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('option-groups/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Delete option group' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'deleteOptionGroup',
  null,
);
__decorate(
  [
    (0, common_1.Post)('option-groups/:groupId/options'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create option within an option group' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('groupId')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String, menu_dto_1.CreateOptionDto]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'createOption',
  null,
);
__decorate(
  [
    (0, common_1.Patch)('options/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update option' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String, menu_dto_1.UpdateOptionDto]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'updateOption',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('options/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
    ),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Delete option' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String]),
    __metadata('design:returntype', Promise),
  ],
  MenuController.prototype,
  'deleteOption',
  null,
);
exports.MenuController = MenuController = __decorate(
  [
    (0, swagger_1.ApiTags)('Menu & Categories'),
    (0, common_1.Controller)('menu'),
    __metadata('design:paramtypes', [menu_service_1.MenuService]),
  ],
  MenuController,
);
//# sourceMappingURL=menu.controller.js.map

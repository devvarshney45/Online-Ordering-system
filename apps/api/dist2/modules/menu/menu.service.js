"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuService = void 0;
const common_1 = require("@nestjs/common");
const menu_repository_1 = require("./menu.repository");
const client_1 = require("@prisma/client");
let MenuService = class MenuService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async createCategory(tenantId, dto) {
        const existing = await this.repository.findCategoryByName(tenantId, dto.name);
        if (existing) {
            throw new common_1.ConflictException(`Category with name '${dto.name}' already exists for this tenant`);
        }
        return this.repository.createCategory(tenantId, dto);
    }
    async getCategories(tenantId, userRole) {
        const isPublicCustomer = !userRole || userRole === client_1.UserRole.CUSTOMER;
        return this.repository.findCategories(tenantId, isPublicCustomer);
    }
    async getCategoryById(tenantId, id) {
        const category = await this.repository.findCategoryById(tenantId, id);
        if (!category) {
            throw new common_1.NotFoundException(`Category with ID '${id}' not found`);
        }
        return category;
    }
    async updateCategory(tenantId, id, dto) {
        await this.getCategoryById(tenantId, id);
        if (dto.name) {
            const existing = await this.repository.findCategoryByName(tenantId, dto.name);
            if (existing && existing.id !== id) {
                throw new common_1.ConflictException(`Category with name '${dto.name}' already exists`);
            }
        }
        await this.repository.updateCategory(tenantId, id, dto);
        return this.getCategoryById(tenantId, id);
    }
    async deleteCategory(tenantId, id) {
        await this.getCategoryById(tenantId, id);
        await this.repository.softDeleteCategory(tenantId, id);
        return { message: 'Category successfully deleted' };
    }
    async reorderCategories(tenantId, dto) {
        for (const item of dto.categoryOrders) {
            const category = await this.repository.findCategoryById(tenantId, item.id);
            if (!category) {
                throw new common_1.BadRequestException(`Category with ID '${item.id}' does not belong to this tenant`);
            }
        }
        await this.repository.reorderCategories(tenantId, dto.categoryOrders);
        return this.repository.findCategories(tenantId, false);
    }
    async createMenuItem(tenantId, dto) {
        await this.getCategoryById(tenantId, dto.categoryId);
        if (dto.sku) {
            const existingSku = await this.repository.findMenuItemBySku(tenantId, dto.sku);
            if (existingSku) {
                throw new common_1.ConflictException(`Menu item with SKU '${dto.sku}' already exists for this tenant`);
            }
        }
        return this.repository.createMenuItem(tenantId, dto);
    }
    async getMenuItems(tenantId, query, userRole) {
        const isPublicCustomer = !userRole || userRole === client_1.UserRole.CUSTOMER;
        return this.repository.findMenuItems(tenantId, query, isPublicCustomer);
    }
    async getMenuItemById(tenantId, id) {
        const item = await this.repository.findMenuItemById(tenantId, id);
        if (!item) {
            throw new common_1.NotFoundException(`Menu item with ID '${id}' not found`);
        }
        return item;
    }
    async updateMenuItem(tenantId, id, dto) {
        await this.getMenuItemById(tenantId, id);
        if (dto.categoryId) {
            await this.getCategoryById(tenantId, dto.categoryId);
        }
        if (dto.sku) {
            const existingSku = await this.repository.findMenuItemBySku(tenantId, dto.sku);
            if (existingSku && existingSku.id !== id) {
                throw new common_1.ConflictException(`Menu item with SKU '${dto.sku}' already exists`);
            }
        }
        return this.repository.updateMenuItem(tenantId, id, dto);
    }
    async updateAvailability(tenantId, id, isAvailable) {
        await this.getMenuItemById(tenantId, id);
        return this.repository.updateAvailability(tenantId, id, isAvailable);
    }
    async deleteMenuItem(tenantId, id) {
        await this.getMenuItemById(tenantId, id);
        await this.repository.softDeleteMenuItem(tenantId, id);
        return { message: 'Menu item successfully deleted' };
    }
    async createOptionGroup(tenantId, itemId, dto) {
        const item = await this.getMenuItemById(tenantId, itemId);
        if (dto.minSelect !== undefined && dto.maxSelect !== undefined) {
            if (dto.minSelect > dto.maxSelect) {
                throw new common_1.BadRequestException('minSelect cannot be greater than maxSelect');
            }
        }
        return this.repository.createOptionGroup(item.id, dto);
    }
    async updateOptionGroup(tenantId, group, dto) {
        const optionGroup = await this.repository.findOptionGroupById(group);
        if (!optionGroup || optionGroup.menuItem.tenantId !== tenantId) {
            throw new common_1.NotFoundException(`Option group with ID '${group}' not found`);
        }
        const minSelect = dto.minSelect ?? optionGroup.minSelect;
        const maxSelect = dto.maxSelect ?? optionGroup.maxSelect;
        if (minSelect > maxSelect) {
            throw new common_1.BadRequestException('minSelect cannot be greater than maxSelect');
        }
        return this.repository.updateOptionGroup(group, dto);
    }
    async deleteOptionGroup(tenantId, group) {
        const optionGroup = await this.repository.findOptionGroupById(group);
        if (!optionGroup || optionGroup.menuItem.tenantId !== tenantId) {
            throw new common_1.NotFoundException(`Option group with ID '${group}' not found`);
        }
        await this.repository.deleteOptionGroup(group);
        return { message: 'Option group successfully deleted' };
    }
    async createOption(tenantId, groupId, dto) {
        const optionGroup = await this.repository.findOptionGroupById(groupId);
        if (!optionGroup || optionGroup.menuItem.tenantId !== tenantId) {
            throw new common_1.NotFoundException(`Option group with ID '${groupId}' not found`);
        }
        return this.repository.createOption(groupId, dto);
    }
    async updateOption(tenantId, optionId, dto) {
        const option = await this.repository.findOptionById(optionId);
        if (!option || option.optionGroup.menuItem.tenantId !== tenantId) {
            throw new common_1.NotFoundException(`Option with ID '${optionId}' not found`);
        }
        return this.repository.updateOption(optionId, dto);
    }
    async deleteOption(tenantId, optionId) {
        const option = await this.repository.findOptionById(optionId);
        if (!option || option.optionGroup.menuItem.tenantId !== tenantId) {
            throw new common_1.NotFoundException(`Option with ID '${optionId}' not found`);
        }
        await this.repository.deleteOption(optionId);
        return { message: 'Option successfully deleted' };
    }
    validateTenantContext(tenantId, userTenantId) {
        const resolvedTenantId = userTenantId || tenantId;
        if (!resolvedTenantId) {
            throw new common_1.ForbiddenException('Tenant context (x-tenant-id header or auth context) is required');
        }
        if (userTenantId && tenantId && userTenantId !== tenantId) {
            throw new common_1.ForbiddenException('Authenticated user tenant mismatch');
        }
        return resolvedTenantId;
    }
};
exports.MenuService = MenuService;
exports.MenuService = MenuService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [menu_repository_1.MenuRepository])
], MenuService);
//# sourceMappingURL=menu.service.js.map
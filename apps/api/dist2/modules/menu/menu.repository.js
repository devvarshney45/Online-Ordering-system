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
exports.MenuRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const client_1 = require("@prisma/client");
let MenuRepository = class MenuRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createCategory(tenantId, dto) {
        return this.prisma.menuCategory.create({
            data: {
                tenantId,
                name: dto.name,
                description: dto.description || null,
                displayOrder: dto.displayOrder ?? 0,
                status: dto.status || client_1.RecordStatus.ACTIVE,
            },
        });
    }
    async findCategoryById(tenantId, id) {
        return this.prisma.menuCategory.findFirst({
            where: {
                id,
                tenantId,
                deletedAt: null,
            },
        });
    }
    async findCategoryByName(tenantId, name) {
        return this.prisma.menuCategory.findFirst({
            where: {
                tenantId,
                name: { equals: name, mode: 'insensitive' },
                deletedAt: null,
            },
        });
    }
    async findCategories(tenantId, onlyActive = false) {
        const where = {
            tenantId,
            deletedAt: null,
        };
        if (onlyActive) {
            where.status = client_1.RecordStatus.ACTIVE;
        }
        return this.prisma.menuCategory.findMany({
            where,
            orderBy: { displayOrder: 'asc' },
        });
    }
    async updateCategory(tenantId, id, dto) {
        return this.prisma.menuCategory.updateMany({
            where: { id, tenantId, deletedAt: null },
            data: {
                ...(dto.name !== undefined && { name: dto.name }),
                ...(dto.description !== undefined && { description: dto.description }),
                ...(dto.displayOrder !== undefined && { displayOrder: dto.displayOrder }),
                ...(dto.status !== undefined && { status: dto.status }),
            },
        });
    }
    async softDeleteCategory(tenantId, id) {
        return this.prisma.menuCategory.updateMany({
            where: { id, tenantId, deletedAt: null },
            data: {
                deletedAt: new Date(),
                status: client_1.RecordStatus.INACTIVE,
            },
        });
    }
    async reorderCategories(tenantId, categoryOrders) {
        return this.prisma.$transaction(categoryOrders.map((item) => this.prisma.menuCategory.updateMany({
            where: { id: item.id, tenantId, deletedAt: null },
            data: { displayOrder: item.displayOrder },
        })));
    }
    async createMenuItem(tenantId, dto) {
        return this.prisma.menuItem.create({
            data: {
                tenantId,
                categoryId: dto.categoryId,
                branchId: dto.branchId || null,
                sku: dto.sku || null,
                name: dto.name,
                description: dto.description || null,
                price: new client_1.Prisma.Decimal(dto.price),
                taxRate: dto.taxRate !== undefined ? new client_1.Prisma.Decimal(dto.taxRate) : new client_1.Prisma.Decimal(0),
                prepTimeMinutes: dto.prepTimeMinutes || null,
                imageUrl: dto.imageUrl || null,
                isAvailable: dto.isAvailable ?? true,
                isVegetarian: dto.isVegetarian ?? false,
                isVegan: dto.isVegan ?? false,
                isGlutenFree: dto.isGlutenFree ?? false,
                status: dto.status || client_1.RecordStatus.ACTIVE,
            },
            include: {
                category: true,
                branch: true,
                optionGroups: {
                    include: { options: true },
                },
            },
        });
    }
    async findMenuItemById(tenantId, id) {
        return this.prisma.menuItem.findFirst({
            where: {
                id,
                tenantId,
                deletedAt: null,
            },
            include: {
                category: true,
                branch: true,
                optionGroups: {
                    include: { options: true },
                },
            },
        });
    }
    async findMenuItemBySku(tenantId, sku) {
        return this.prisma.menuItem.findFirst({
            where: {
                tenantId,
                sku: { equals: sku, mode: 'insensitive' },
                deletedAt: null,
            },
        });
    }
    async findMenuItems(tenantId, query, onlyActive = false) {
        const page = query.page || 1;
        const limit = query.limit || 10;
        const skip = (page - 1) * limit;
        const where = {
            tenantId,
            deletedAt: null,
        };
        if (onlyActive) {
            where.status = client_1.RecordStatus.ACTIVE;
            where.isAvailable = true;
        }
        else {
            if (query.status)
                where.status = query.status;
            if (query.isAvailable !== undefined)
                where.isAvailable = query.isAvailable;
        }
        if (query.categoryId)
            where.categoryId = query.categoryId;
        if (query.branchId)
            where.branchId = query.branchId;
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { description: { contains: query.search, mode: 'insensitive' } },
                { sku: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [items, total] = await Promise.all([
            this.prisma.menuItem.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    category: true,
                    branch: true,
                    optionGroups: {
                        include: { options: true },
                    },
                },
            }),
            this.prisma.menuItem.count({ where }),
        ]);
        return {
            data: items,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async updateMenuItem(tenantId, id, dto) {
        const data = {};
        if (dto.name !== undefined)
            data.name = dto.name;
        if (dto.description !== undefined)
            data.description = dto.description;
        if (dto.price !== undefined)
            data.price = new client_1.Prisma.Decimal(dto.price);
        if (dto.taxRate !== undefined)
            data.taxRate = new client_1.Prisma.Decimal(dto.taxRate);
        if (dto.prepTimeMinutes !== undefined)
            data.prepTimeMinutes = dto.prepTimeMinutes;
        if (dto.imageUrl !== undefined)
            data.imageUrl = dto.imageUrl;
        if (dto.isAvailable !== undefined)
            data.isAvailable = dto.isAvailable;
        if (dto.isVegetarian !== undefined)
            data.isVegetarian = dto.isVegetarian;
        if (dto.isVegan !== undefined)
            data.isVegan = dto.isVegan;
        if (dto.isGlutenFree !== undefined)
            data.isGlutenFree = dto.isGlutenFree;
        if (dto.status !== undefined)
            data.status = dto.status;
        if (dto.sku !== undefined)
            data.sku = dto.sku;
        if (dto.categoryId !== undefined) {
            data.category = { connect: { id: dto.categoryId } };
        }
        if (dto.branchId !== undefined) {
            data.branch = dto.branchId ? { connect: { id: dto.branchId } } : { disconnect: true };
        }
        await this.prisma.menuItem.updateMany({
            where: { id, tenantId, deletedAt: null },
            data,
        });
        return this.findMenuItemById(tenantId, id);
    }
    async updateAvailability(tenantId, id, isAvailable) {
        await this.prisma.menuItem.updateMany({
            where: { id, tenantId, deletedAt: null },
            data: { isAvailable },
        });
        return this.findMenuItemById(tenantId, id);
    }
    async softDeleteMenuItem(tenantId, id) {
        return this.prisma.menuItem.updateMany({
            where: { id, tenantId, deletedAt: null },
            data: {
                deletedAt: new Date(),
                status: client_1.RecordStatus.INACTIVE,
                isAvailable: false,
            },
        });
    }
    async createOptionGroup(menuItemId, dto) {
        return this.prisma.menuItemOptionGroup.create({
            data: {
                menuItemId,
                name: dto.name,
                minSelect: dto.minSelect ?? 0,
                maxSelect: dto.maxSelect ?? 1,
                isRequired: dto.isRequired ?? false,
            },
            include: { options: true },
        });
    }
    async findOptionGroupById(id) {
        return this.prisma.menuItemOptionGroup.findUnique({
            where: { id },
            include: { menuItem: true, options: true },
        });
    }
    async updateOptionGroup(id, dto) {
        return this.prisma.menuItemOptionGroup.update({
            where: { id },
            data: {
                ...(dto.name !== undefined && { name: dto.name }),
                ...(dto.minSelect !== undefined && { minSelect: dto.minSelect }),
                ...(dto.maxSelect !== undefined && { maxSelect: dto.maxSelect }),
                ...(dto.isRequired !== undefined && { isRequired: dto.isRequired }),
            },
            include: { options: true },
        });
    }
    async deleteOptionGroup(id) {
        return this.prisma.menuItemOptionGroup.delete({
            where: { id },
        });
    }
    async createOption(optionGroupId, dto) {
        return this.prisma.menuItemOption.create({
            data: {
                optionGroupId,
                name: dto.name,
                additionalPrice: new client_1.Prisma.Decimal(dto.additionalPrice ?? 0.0),
                isAvailable: dto.isAvailable ?? true,
            },
        });
    }
    async findOptionById(id) {
        return this.prisma.menuItemOption.findUnique({
            where: { id },
            include: { optionGroup: { include: { menuItem: true } } },
        });
    }
    async updateOption(id, dto) {
        return this.prisma.menuItemOption.update({
            where: { id },
            data: {
                ...(dto.name !== undefined && { name: dto.name }),
                ...(dto.additionalPrice !== undefined && {
                    additionalPrice: new client_1.Prisma.Decimal(dto.additionalPrice),
                }),
                ...(dto.isAvailable !== undefined && { isAvailable: dto.isAvailable }),
            },
        });
    }
    async deleteOption(id) {
        return this.prisma.menuItemOption.delete({
            where: { id },
        });
    }
};
exports.MenuRepository = MenuRepository;
exports.MenuRepository = MenuRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MenuRepository);
//# sourceMappingURL=menu.repository.js.map
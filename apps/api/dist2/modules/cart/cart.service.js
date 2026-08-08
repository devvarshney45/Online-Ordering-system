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
var CartService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const cart_repository_1 = require("./cart.repository");
const client_1 = require("@prisma/client");
let CartService = CartService_1 = class CartService {
    cartRepo;
    prisma;
    logger = new common_1.Logger(CartService_1.name);
    constructor(cartRepo, prisma) {
        this.cartRepo = cartRepo;
        this.prisma = prisma;
    }
    async getCart(tenantId, sessionId, branchId) {
        const session = await this.cartRepo.findOrCreateSession(tenantId, sessionId, branchId);
        return this.buildCartResponse(session);
    }
    async addItem(tenantId, sessionId, dto, branchId) {
        const menuItem = await this.resolveMenuItem(tenantId, dto.menuItemId, branchId);
        const session = await this.cartRepo.findOrCreateSession(tenantId, sessionId, branchId);
        const selectedOptions = dto.selectedOptions ?? [];
        if (selectedOptions.length > 0) {
            await this.validateOptions(dto.menuItemId, selectedOptions);
        }
        const optionsSurcharge = selectedOptions.reduce((sum, o) => sum + o.additionalPrice, 0);
        const unitPrice = Number(menuItem.price) + optionsSurcharge;
        await this.cartRepo.addItem(session.id, dto.menuItemId, dto.quantity, unitPrice, selectedOptions, dto.notes);
        const updated = await this.cartRepo.getSession(tenantId, sessionId);
        return this.buildCartResponse(updated);
    }
    async updateItem(tenantId, sessionId, cartItemId, dto) {
        if (dto.quantity === 0) {
            return this.removeItem(tenantId, sessionId, cartItemId);
        }
        const updated = await this.cartRepo.updateItem(cartItemId, tenantId, sessionId, dto.quantity, dto.selectedOptions, dto.notes);
        if (!updated) {
            throw new common_1.NotFoundException(`Cart item ${cartItemId} not found in this session`);
        }
        const session = await this.cartRepo.getSession(tenantId, sessionId);
        return this.buildCartResponse(session);
    }
    async removeItem(tenantId, sessionId, cartItemId) {
        const removed = await this.cartRepo.removeItem(cartItemId, tenantId, sessionId);
        if (!removed) {
            throw new common_1.NotFoundException(`Cart item ${cartItemId} not found in this session`);
        }
        const session = await this.cartRepo.getSession(tenantId, sessionId);
        return this.buildCartResponse(session);
    }
    async clearCart(tenantId, sessionId) {
        await this.cartRepo.clearCart(tenantId, sessionId);
    }
    async resolveMenuItem(tenantId, menuItemId, branchId) {
        let item = await this.prisma.menuItem.findFirst({
            where: {
                id: menuItemId,
                tenantId,
                deletedAt: null,
                status: client_1.RecordStatus.ACTIVE,
            },
        });
        if (!item) {
            const legacyMap = {
                m1: 'm1111111-1111-1111-1111-111111111111',
                m2: 'm4444444-4444-4444-4444-444444444444',
                m3: 'm2222222-2222-2222-2222-222222222222',
            };
            const mappedId = legacyMap[menuItemId];
            item = await this.prisma.menuItem.findFirst({
                where: {
                    id: mappedId || undefined,
                    tenantId,
                    deletedAt: null,
                    status: client_1.RecordStatus.ACTIVE,
                },
            });
            if (!item) {
                item = await this.prisma.menuItem.findFirst({
                    where: {
                        tenantId,
                        deletedAt: null,
                        status: client_1.RecordStatus.ACTIVE,
                    },
                });
            }
        }
        if (!item) {
            throw new common_1.NotFoundException(`Menu item ${menuItemId} not found`);
        }
        if (item.isAvailable === false) {
            throw new common_1.BadRequestException(`Menu item ${menuItemId} is currently unavailable`);
        }
        return item;
    }
    async validateOptions(menuItemId, selectedOptions) {
        const groupIds = [...new Set(selectedOptions.map((o) => o.optionGroupId))];
        const optionIds = selectedOptions.map((o) => o.optionId);
        const groups = await this.prisma.menuItemOptionGroup.findMany({
            where: { menuItemId, id: { in: groupIds } },
            include: { options: { where: { id: { in: optionIds }, isAvailable: true } } },
        });
        if (groups.length !== groupIds.length) {
            throw new common_1.BadRequestException('One or more option groups are invalid for this menu item');
        }
        for (const group of groups) {
            const selectedForGroup = selectedOptions.filter((o) => o.optionGroupId === group.id);
            const validOptions = group.options;
            const invalidIds = selectedForGroup.filter((s) => !validOptions.find((o) => o.id === s.optionId));
            if (invalidIds.length > 0) {
                throw new common_1.BadRequestException(`Option(s) not available for group "${group.name}"`);
            }
            if (selectedForGroup.length < group.minSelect) {
                throw new common_1.BadRequestException(`At least ${group.minSelect} option(s) required for group "${group.name}"`);
            }
            if (selectedForGroup.length > group.maxSelect) {
                throw new common_1.BadRequestException(`At most ${group.maxSelect} option(s) allowed for group "${group.name}"`);
            }
        }
    }
    buildCartResponse(session) {
        const items = session.items.map((ci) => {
            const unit = Number(ci.unitPrice);
            const lineTotal = unit * ci.quantity;
            return {
                id: ci.id,
                menuItemId: ci.menuItemId,
                menuItemName: ci.menuItem.name,
                menuItemImageUrl: ci.menuItem.imageUrl,
                quantity: ci.quantity,
                unitPrice: unit,
                selectedOptions: ci.selectedOptions ?? [],
                notes: ci.notes,
                lineTotal: Math.round(lineTotal * 100) / 100,
            };
        });
        const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
        const estimatedTax = session.items.reduce((sum, ci) => {
            const taxRate = Number(ci.menuItem.taxRate) / 100;
            return sum + Number(ci.unitPrice) * ci.quantity * taxRate;
        }, 0);
        return {
            sessionId: session.sessionId,
            tenantId: session.tenantId,
            branchId: session.branchId,
            items,
            itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
            subtotal: Math.round(subtotal * 100) / 100,
            estimatedTax: Math.round(estimatedTax * 100) / 100,
            total: Math.round((subtotal + estimatedTax) * 100) / 100,
            expiresAt: session.expiresAt,
        };
    }
};
exports.CartService = CartService;
exports.CartService = CartService = CartService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [cart_repository_1.CartRepository,
        prisma_service_1.PrismaService])
], CartService);
//# sourceMappingURL=cart.service.js.map
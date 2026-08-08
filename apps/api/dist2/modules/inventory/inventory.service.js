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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
let InventoryService = class InventoryService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getInventory(tenantId, branchId) {
        return this.prisma.inventoryItem.findMany({
            where: { tenantId, branchId },
            orderBy: { name: 'asc' },
        });
    }
    async createInventoryItem(tenantId, branchId, data) {
        return this.prisma.inventoryItem.create({
            data: {
                tenantId,
                branchId,
                name: data.name,
                unit: data.unit || 'kg',
                quantity: data.quantity || 0,
                minReorderLevel: data.minReorderLevel || 5,
                unitCost: data.unitCost || 0,
            },
        });
    }
    async updateStock(tenantId, itemId, quantity) {
        const item = await this.prisma.inventoryItem.findUnique({ where: { id: itemId } });
        if (!item || item.tenantId !== tenantId) {
            throw new common_1.NotFoundException(`Inventory item ${itemId} not found`);
        }
        return this.prisma.inventoryItem.update({
            where: { id: itemId },
            data: { quantity },
        });
    }
    async getSuppliers(tenantId) {
        return this.prisma.supplier.findMany({
            where: { tenantId },
            orderBy: { name: 'asc' },
        });
    }
    async createSupplier(tenantId, data) {
        return this.prisma.supplier.create({
            data: {
                tenantId,
                name: data.name,
                contactPerson: data.contactPerson,
                email: data.email,
                phone: data.phone,
                address: data.address,
            },
        });
    }
    async getPurchaseOrders(tenantId, branchId) {
        return this.prisma.purchaseOrder.findMany({
            where: { tenantId, branchId },
            include: { supplier: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createPurchaseOrder(tenantId, branchId, data) {
        const orderNumber = `PO-${Math.floor(100000 + Math.random() * 900000)}`;
        return this.prisma.purchaseOrder.create({
            data: {
                tenantId,
                branchId,
                supplierId: data.supplierId,
                orderNumber,
                totalCost: data.totalCost,
                items: data.items || [],
                status: 'PENDING',
            },
        });
    }
    async deductOrderInventory(tenantId, branchId, items) {
        return this.prisma.$transaction(async (tx) => {
            for (const item of items) {
                const recipes = await tx.recipe.findMany({
                    where: { tenantId, menuItemId: item.menuItemId },
                    include: { inventoryItem: true },
                });
                for (const recipe of recipes) {
                    const invItem = recipe.inventoryItem;
                    const required = Number(recipe.quantityRequired) * item.quantity;
                    const currentQty = Number(invItem.quantity);
                    if (currentQty < required) {
                        console.warn(`[INVENTORY_WARNING] Insufficient stock for ${invItem.name} in branch ${branchId}. Available: ${currentQty}, Required: ${required}`);
                        const newQty = Math.max(0, currentQty - required);
                        await tx.inventoryItem.update({
                            where: { id: invItem.id },
                            data: { quantity: newQty },
                        });
                        if (newQty === 0) {
                            await tx.menuItem.update({
                                where: { id: item.menuItemId },
                                data: { isAvailable: false },
                            });
                        }
                    }
                    else {
                        const newQty = currentQty - required;
                        await tx.inventoryItem.update({
                            where: { id: invItem.id },
                            data: { quantity: newQty },
                        });
                        if (newQty <= Number(invItem.minReorderLevel)) {
                            console.warn(`[INVENTORY_LOW_STOCK] Low stock alert for ${invItem.name}. Current: ${newQty}, MinReorder: ${invItem.minReorderLevel}`);
                        }
                        if (newQty === 0) {
                            await tx.menuItem.update({
                                where: { id: item.menuItemId },
                                data: { isAvailable: false },
                            });
                        }
                    }
                }
            }
        });
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map
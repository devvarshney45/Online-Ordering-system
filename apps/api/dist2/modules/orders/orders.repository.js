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
exports.OrdersRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const client_1 = require("@prisma/client");
let OrdersRepository = class OrdersRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        return this.prisma.order.create({
            data: {
                tenantId: data.tenantId,
                branchId: data.branchId,
                userId: data.userId ?? null,
                orderNumber: data.orderNumber,
                type: data.type,
                status: client_1.OrderStatus.PENDING,
                subtotal: data.subtotal,
                taxAmount: data.taxAmount,
                discountAmount: data.couponDiscountAmount || 0,
                totalAmount: data.totalAmount,
                notes: data.notes ?? null,
                tableNumber: data.tableNumber ?? null,
                deliveryAddress: (data.deliveryAddress ?? null),
                qrCodeId: data.qrCodeId ?? null,
                scheduledAt: data.scheduledAt ?? null,
                couponCode: data.couponCode ?? null,
                couponDiscountAmount: (data.couponDiscountAmount ?? null),
                items: {
                    create: data.items.map((item) => ({
                        menuItemId: item.menuItemId,
                        menuItemName: item.menuItemName,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                        taxRate: item.taxRate,
                        selectedOptions: item.selectedOptions,
                        notes: item.notes ?? null,
                        subtotal: item.subtotal,
                    })),
                },
                statusHistory: {
                    create: { status: client_1.OrderStatus.PENDING, note: 'Order placed' },
                },
            },
            include: this.defaultIncludes(),
        });
    }
    async findById(tenantId, orderId) {
        return this.prisma.order.findFirst({
            where: { id: orderId, tenantId },
            include: this.defaultIncludes(),
        });
    }
    async findByOrderNumber(tenantId, orderNumber) {
        return this.prisma.order.findUnique({
            where: { tenantId_orderNumber: { tenantId, orderNumber } },
        });
    }
    async findMany(tenantId, filters) {
        const where = {
            tenantId,
            ...(filters.status && { status: filters.status }),
            ...(filters.type && { type: filters.type }),
            ...(filters.branchId && { branchId: filters.branchId }),
        };
        const skip = (filters.page - 1) * filters.limit;
        const [data, total] = await this.prisma.$transaction([
            this.prisma.order.findMany({
                where,
                skip,
                take: filters.limit,
                orderBy: { createdAt: 'desc' },
                include: this.defaultIncludes(),
            }),
            this.prisma.order.count({ where }),
        ]);
        return { data, total, page: filters.page, limit: filters.limit };
    }
    async updateStatus(tenantId, orderId, status, note, changedBy) {
        const order = await this.prisma.order.findFirst({ where: { id: orderId, tenantId } });
        if (!order)
            return null;
        const completedAt = status === client_1.OrderStatus.DELIVERED ||
            status === client_1.OrderStatus.COMPLETED ||
            status === client_1.OrderStatus.CANCELLED
            ? new Date()
            : undefined;
        return this.prisma.order.update({
            where: { id: orderId },
            data: {
                status,
                ...(completedAt && { completedAt }),
                statusHistory: {
                    create: { status, note: note ?? null, changedBy: changedBy ?? null },
                },
            },
            include: this.defaultIncludes(),
        });
    }
    async generateOrderNumber(tenantId) {
        const date = new Date();
        const prefix = `ORD-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
        const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const count = await this.prisma.order.count({
            where: { tenantId, createdAt: { gte: startOfDay } },
        });
        return `${prefix}-${String(count + 1).padStart(4, '0')}`;
    }
    defaultIncludes() {
        return {
            items: true,
            statusHistory: { orderBy: { createdAt: 'desc' } },
            branch: { select: { id: true, name: true, code: true } },
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
        };
    }
};
exports.OrdersRepository = OrdersRepository;
exports.OrdersRepository = OrdersRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrdersRepository);
//# sourceMappingURL=orders.repository.js.map
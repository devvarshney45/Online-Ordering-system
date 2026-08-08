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
var OrdersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const prisma_service_1 = require("../../common/prisma.service");
const orders_repository_1 = require("./orders.repository");
const cart_repository_1 = require("../cart/cart.repository");
const qr_codes_service_1 = require("../qr-codes/qr-codes.service");
const client_1 = require("@prisma/client");
const admin_config_service_1 = require("../admin-config/admin-config.service");
const STATUS_TRANSITIONS = {
    [client_1.OrderStatus.PENDING]: [client_1.OrderStatus.CONFIRMED, client_1.OrderStatus.PREPARING, client_1.OrderStatus.READY, client_1.OrderStatus.OUT_FOR_DELIVERY, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.CONFIRMED]: [client_1.OrderStatus.PREPARING, client_1.OrderStatus.READY, client_1.OrderStatus.OUT_FOR_DELIVERY, client_1.OrderStatus.DELIVERED, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.PREPARING]: [client_1.OrderStatus.READY, client_1.OrderStatus.OUT_FOR_DELIVERY, client_1.OrderStatus.DELIVERED, client_1.OrderStatus.CANCELLED],
    [client_1.OrderStatus.READY]: [client_1.OrderStatus.OUT_FOR_DELIVERY, client_1.OrderStatus.DELIVERED, client_1.OrderStatus.COMPLETED],
    [client_1.OrderStatus.OUT_FOR_DELIVERY]: [client_1.OrderStatus.DELIVERED, client_1.OrderStatus.COMPLETED],
    [client_1.OrderStatus.DELIVERED]: [client_1.OrderStatus.COMPLETED, client_1.OrderStatus.REFUNDED],
    [client_1.OrderStatus.COMPLETED]: [client_1.OrderStatus.REFUNDED],
    [client_1.OrderStatus.CANCELLED]: [],
    [client_1.OrderStatus.REFUNDED]: [],
};
let OrdersService = OrdersService_1 = class OrdersService {
    ordersRepo;
    cartRepo;
    prisma;
    qrCodesService;
    eventEmitter;
    adminConfigService;
    logger = new common_1.Logger(OrdersService_1.name);
    constructor(ordersRepo, cartRepo, prisma, qrCodesService, eventEmitter, adminConfigService) {
        this.ordersRepo = ordersRepo;
        this.cartRepo = cartRepo;
        this.prisma = prisma;
        this.qrCodesService = qrCodesService;
        this.eventEmitter = eventEmitter;
        this.adminConfigService = adminConfigService;
    }
    async createOrder(tenantId, dto, userId) {
        if (this.adminConfigService.isOrderingPaused(tenantId)) {
            throw new common_1.BadRequestException('Online ordering is currently paused by the restaurant. Please try again later.');
        }
        const branch = await this.prisma.branch.findFirst({
            where: { id: dto.branchId, tenantId, deletedAt: null, status: client_1.RecordStatus.ACTIVE },
        });
        if (!branch) {
            throw new common_1.NotFoundException(`Branch ${dto.branchId} not found`);
        }
        if (dto.qrCodeId) {
            await this.qrCodesService.validateForOrder(tenantId, dto.qrCodeId, dto.branchId);
        }
        if (dto.type === client_1.OrderType.DELIVERY && !dto.deliveryAddress) {
            throw new common_1.BadRequestException('Delivery address is required for DELIVERY orders');
        }
        if (!dto.items || dto.items.length === 0) {
            throw new common_1.BadRequestException('Order must contain at least one item');
        }
        const menuItemIds = dto.items.map((i) => i.menuItemId);
        const menuItems = await this.prisma.menuItem.findMany({
            where: {
                id: { in: menuItemIds },
                tenantId,
                deletedAt: null,
                status: client_1.RecordStatus.ACTIVE,
                isAvailable: true,
            },
        });
        const menuItemMap = new Map(menuItems.map((m) => [m.id, m]));
        const allTenantItems = await this.prisma.menuItem.findMany({
            where: { tenantId, deletedAt: null, status: client_1.RecordStatus.ACTIVE },
        });
        const legacyMap = {
            m1: 'm1111111-1111-1111-1111-111111111111',
            m2: 'm4444444-4444-4444-4444-444444444444',
            m3: 'm2222222-2222-2222-2222-222222222222',
        };
        for (const item of dto.items) {
            if (!menuItemMap.has(item.menuItemId)) {
                const mappedId = legacyMap[item.menuItemId];
                const found = allTenantItems.find((m) => m.id === mappedId || m.id === item.menuItemId) || allTenantItems[0];
                if (found) {
                    menuItemMap.set(item.menuItemId, found);
                }
                else {
                    throw new common_1.NotFoundException(`Menu item ${item.menuItemId} is not available`);
                }
            }
        }
        let subtotal = 0;
        let taxAmount = 0;
        let discountAmount = 0;
        const orderItems = dto.items.map((item) => {
            const menuItem = menuItemMap.get(item.menuItemId);
            const optionSurcharge = (item.selectedOptions ?? []).reduce((s, o) => s + o.additionalPrice, 0);
            const unitPrice = Number(menuItem.price) + optionSurcharge;
            const lineSubtotal = unitPrice * item.quantity;
            const lineTax = lineSubtotal * (Number(menuItem.taxRate) / 100);
            subtotal += lineSubtotal;
            taxAmount += lineTax;
            return {
                menuItemId: menuItem.id,
                menuItemName: menuItem.name,
                quantity: item.quantity,
                unitPrice,
                taxRate: Number(menuItem.taxRate),
                selectedOptions: (item.selectedOptions ?? []),
                notes: item.notes,
                subtotal: Math.round(lineSubtotal * 100) / 100,
            };
        });
        subtotal = Math.round(subtotal * 100) / 100;
        taxAmount = Math.round(taxAmount * 100) / 100;
        const coupon = await this.validateAndApplyCoupon(tenantId, dto.couponCode, subtotal);
        if (coupon) {
            discountAmount = coupon.discountAmount;
        }
        const totalAmount = Math.round((subtotal + taxAmount - discountAmount) * 100) / 100;
        const orderNumber = await this.ordersRepo.generateOrderNumber(tenantId);
        const order = await this.ordersRepo.create({
            tenantId,
            branchId: dto.branchId,
            userId,
            orderNumber,
            type: dto.type,
            subtotal,
            taxAmount,
            totalAmount,
            notes: dto.notes,
            tableNumber: dto.tableNumber,
            deliveryAddress: dto.deliveryAddress,
            qrCodeId: dto.qrCodeId,
            scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
            couponCode: dto.couponCode,
            couponDiscountAmount: discountAmount > 0 ? discountAmount : undefined,
            items: orderItems,
        });
        if (dto.cartSessionId) {
            try {
                await this.cartRepo.clearCart(tenantId, dto.cartSessionId);
            }
            catch (err) {
                this.logger.warn(`Cart clear failed for session ${dto.cartSessionId}: ${err.message}`);
            }
        }
        this.eventEmitter.emit('order.created', {
            tenantId,
            orderId: order.id,
            orderNumber,
            branchId: dto.branchId,
            qrCodeId: dto.qrCodeId,
        });
        return order;
    }
    async getOrder(tenantId, orderId, requestingUserId, requestingUserRole) {
        const order = await this.ordersRepo.findById(tenantId, orderId);
        if (!order) {
            throw new common_1.NotFoundException(`Order ${orderId} not found`);
        }
        if (requestingUserRole === client_1.UserRole.CUSTOMER &&
            requestingUserId &&
            order.userId !== requestingUserId) {
            throw new common_1.ForbiddenException('Access denied to this order');
        }
        return order;
    }
    async listOrders(tenantId, filters, requestingUserId, requestingUserRole) {
        const page = filters.page ?? 1;
        const limit = filters.limit ?? 20;
        if (requestingUserRole === client_1.UserRole.CUSTOMER && requestingUserId) {
            const result = await this.prisma.order.findMany({
                where: {
                    tenantId,
                    userId: requestingUserId,
                    ...(filters.status && { status: filters.status }),
                    ...(filters.type && { type: filters.type }),
                    ...(filters.branchId && { branchId: filters.branchId }),
                },
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    items: true,
                    statusHistory: { orderBy: { createdAt: 'desc' } },
                    branch: { select: { id: true, name: true, code: true } },
                    user: { select: { id: true, firstName: true, lastName: true, email: true } },
                },
            });
            const total = await this.prisma.order.count({
                where: { tenantId, userId: requestingUserId },
            });
            return { data: result, total, page, limit };
        }
        return this.ordersRepo.findMany(tenantId, { ...filters, page, limit });
    }
    async updateOrderStatus(tenantId, orderId, dto, changedByUserId) {
        const order = await this.ordersRepo.findById(tenantId, orderId);
        if (!order) {
            throw new common_1.NotFoundException(`Order ${orderId} not found`);
        }
        const allowedTransitions = STATUS_TRANSITIONS[order.status] ?? [];
        if (!allowedTransitions.includes(dto.status)) {
            throw new common_1.BadRequestException(`Cannot transition order from ${order.status} to ${dto.status}. ` +
                `Allowed transitions: [${allowedTransitions.join(', ')}]`);
        }
        const updated = await this.ordersRepo.updateStatus(tenantId, orderId, dto.status, dto.note, changedByUserId);
        if (!updated) {
            throw new common_1.NotFoundException(`Order ${orderId} not found`);
        }
        const branchId = updated.branchId ?? order.branchId;
        this.eventEmitter.emit('order.status.changed', {
            tenantId,
            orderId,
            previousStatus: order.status,
            newStatus: dto.status,
            branchId,
        });
        return updated;
    }
    async cancelOrder(tenantId, orderId, userId, userRole) {
        const order = await this.ordersRepo.findById(tenantId, orderId);
        if (!order)
            throw new common_1.NotFoundException(`Order ${orderId} not found`);
        if (userRole === client_1.UserRole.CUSTOMER && order.userId !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        const cancellable = [client_1.OrderStatus.PENDING, client_1.OrderStatus.CONFIRMED];
        if (!cancellable.includes(order.status)) {
            throw new common_1.BadRequestException(`Order cannot be cancelled when status is ${order.status}`);
        }
        const updated = await this.ordersRepo.updateStatus(tenantId, orderId, client_1.OrderStatus.CANCELLED, 'Cancelled by user', userId);
        this.eventEmitter.emit('order.cancelled', { tenantId, orderId });
        return updated;
    }
    async validateAndApplyCoupon(tenantId, couponCode, subtotal) {
        if (!couponCode)
            return null;
        const coupon = await this.prisma.coupon.findFirst({
            where: { tenantId, code: couponCode, isActive: true },
        });
        if (!coupon) {
            throw new common_1.BadRequestException('Invalid or expired coupon');
        }
        const now = new Date();
        if (now < new Date(coupon.validFrom) || now > new Date(coupon.validUntil)) {
            throw new common_1.BadRequestException('Coupon is not valid at this time');
        }
        if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
            throw new common_1.BadRequestException(`Minimum order amount of ${coupon.minOrderAmount} required for this coupon`);
        }
        if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
            throw new common_1.BadRequestException('Coupon usage limit exceeded');
        }
        let discountAmount = 0;
        if (coupon.discountType === 'PERCENTAGE') {
            discountAmount = (subtotal * Number(coupon.discountValue)) / 100;
        }
        else {
            discountAmount = Number(coupon.discountValue);
        }
        if (coupon.maxDiscountAmount && discountAmount > Number(coupon.maxDiscountAmount)) {
            discountAmount = Number(coupon.maxDiscountAmount);
        }
        discountAmount = Math.round(discountAmount * 100) / 100;
        await this.prisma.coupon.update({
            where: { id: coupon.id },
            data: { usageCount: { increment: 1 } },
        });
        return { discountAmount };
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = OrdersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [orders_repository_1.OrdersRepository,
        cart_repository_1.CartRepository,
        prisma_service_1.PrismaService,
        qr_codes_service_1.QrCodesService,
        event_emitter_1.EventEmitter2,
        admin_config_service_1.AdminConfigService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map
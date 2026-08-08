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
exports.CheckoutService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const orders_service_1 = require("../orders/orders.service");
const cart_service_1 = require("../cart/cart.service");
const payments_service_1 = require("../payments/payments.service");
const client_1 = require("@prisma/client");
let CheckoutService = class CheckoutService {
    prisma;
    ordersService;
    cartService;
    paymentsService;
    constructor(prisma, ordersService, cartService, paymentsService) {
        this.prisma = prisma;
        this.ordersService = ordersService;
        this.cartService = cartService;
        this.paymentsService = paymentsService;
    }
    async processCheckout(tenantId, dto, userId) {
        const branch = await this.prisma.branch.findFirst({
            where: { id: dto.branchId, tenantId, status: client_1.RecordStatus.ACTIVE, deletedAt: null },
        });
        if (!branch) {
            throw new common_1.NotFoundException(`Branch ${dto.branchId} not found`);
        }
        if (branch.isOrderingPaused) {
            throw new common_1.BadRequestException('Online ordering is currently paused for this branch');
        }
        if (branch.openingTime && branch.closingTime) {
            const now = new Date();
            const currentHHMM = now.toTimeString().substring(0, 5);
            if (currentHHMM < branch.openingTime || currentHHMM > branch.closingTime) {
                throw new common_1.BadRequestException(`Branch is currently closed. Operating hours: ${branch.openingTime} - ${branch.closingTime}`);
            }
        }
        if (dto.scheduledAt) {
            const scheduledDate = new Date(dto.scheduledAt);
            if (isNaN(scheduledDate.getTime()) || scheduledDate.getTime() <= Date.now()) {
                throw new common_1.BadRequestException('Scheduled order time must be a valid date in the future');
            }
        }
        let itemsToOrder = dto.items;
        if ((!itemsToOrder || itemsToOrder.length === 0) && dto.cartSessionId) {
            const cart = await this.cartService.getCart(tenantId, dto.cartSessionId, dto.branchId);
            if (!cart || cart.items.length === 0) {
                throw new common_1.BadRequestException('Cart is empty. Cannot process checkout.');
            }
            itemsToOrder = cart.items.map((ci) => ({
                menuItemId: ci.menuItemId,
                quantity: ci.quantity,
                selectedOptions: ci.selectedOptions,
                notes: ci.notes ?? undefined,
            }));
        }
        if (!itemsToOrder || itemsToOrder.length === 0) {
            throw new common_1.BadRequestException('Checkout must contain at least one item');
        }
        const order = await this.ordersService.createOrder(tenantId, {
            branchId: dto.branchId,
            type: dto.type,
            items: itemsToOrder,
            deliveryAddress: dto.deliveryAddress,
            tableNumber: dto.tableNumber,
            qrCodeId: dto.qrCodeId,
            cartSessionId: dto.cartSessionId,
            couponCode: dto.couponCode,
            scheduledAt: dto.scheduledAt,
            notes: dto.notes,
        }, userId);
        let payment = null;
        try {
            payment = await this.paymentsService.createPaymentIntent(tenantId, { orderId: order.id });
        }
        catch (err) {
            payment = { orderId: order.id, status: 'requires_payment_method', amount: Number(order.totalAmount) * 100 };
        }
        return {
            success: true,
            order,
            payment,
        };
    }
};
exports.CheckoutService = CheckoutService;
exports.CheckoutService = CheckoutService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        orders_service_1.OrdersService,
        cart_service_1.CartService,
        payments_service_1.PaymentsService])
], CheckoutService);
//# sourceMappingURL=checkout.service.js.map
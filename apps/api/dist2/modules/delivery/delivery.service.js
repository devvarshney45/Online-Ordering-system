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
var DeliveryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeliveryService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const prisma_service_1 = require("../../common/prisma.service");
const orders_service_1 = require("../orders/orders.service");
const client_1 = require("@prisma/client");
let DeliveryService = DeliveryService_1 = class DeliveryService {
    prisma;
    ordersService;
    eventEmitter;
    logger = new common_1.Logger(DeliveryService_1.name);
    otpStore = new Map();
    constructor(prisma, ordersService, eventEmitter) {
        this.prisma = prisma;
        this.ordersService = ordersService;
        this.eventEmitter = eventEmitter;
    }
    async assignDriver(tenantId, orderId, dto) {
        const order = await this.prisma.order.findFirst({
            where: { id: orderId, tenantId },
        });
        if (!order) {
            throw new common_1.NotFoundException(`Order ${orderId} not found`);
        }
        if (order.type !== client_1.OrderType.DELIVERY) {
            throw new common_1.BadRequestException(`Order ${orderId} is not a DELIVERY order`);
        }
        const driver = await this.prisma.user.findFirst({
            where: { id: dto.driverId, tenantId },
        });
        if (!driver) {
            throw new common_1.NotFoundException(`Delivery driver ${dto.driverId} not found`);
        }
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        this.otpStore.set(orderId, otp);
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        await this.prisma.deliveryOtp.upsert({
            where: { orderId },
            create: { orderId, otpCode: otp, expiresAt },
            update: { otpCode: otp, isVerified: false, expiresAt },
        });
        const updatedOrder = await this.ordersService.updateOrderStatus(tenantId, orderId, {
            status: client_1.OrderStatus.OUT_FOR_DELIVERY,
            note: `Driver ${driver.firstName} ${driver.lastName} assigned. OTP generated.`,
        });
        this.eventEmitter.emit('order.delivery.assigned', {
            tenantId,
            orderId,
            driverId: dto.driverId,
            otp,
        });
        this.logger.log(`Assigned driver ${dto.driverId} to order ${orderId}. Delivery OTP: ${otp}`);
        return {
            orderId: updatedOrder.id,
            orderNumber: updatedOrder.orderNumber,
            driverId: dto.driverId,
            driverName: `${driver.firstName} ${driver.lastName}`,
            status: updatedOrder.status,
            deliveryAddress: updatedOrder.deliveryAddress,
            otp,
        };
    }
    async getDriverDeliveries(tenantId, driverId) {
        this.logger.log(`Fetching active deliveries for driver ${driverId}`);
        const activeStatuses = [client_1.OrderStatus.READY, client_1.OrderStatus.OUT_FOR_DELIVERY];
        const orders = await this.prisma.order.findMany({
            where: {
                tenantId,
                type: client_1.OrderType.DELIVERY,
                status: { in: activeStatuses },
            },
            include: {
                branch: { select: { name: true, address: true, phone: true } },
                items: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        return orders.map((order) => ({
            id: order.id,
            orderNumber: order.orderNumber,
            status: order.status,
            deliveryAddress: order.deliveryAddress,
            totalAmount: Number(order.totalAmount),
            branchName: order.branch.name,
            branchAddress: order.branch.address,
            itemCount: order.items.length,
            createdAt: order.createdAt,
        }));
    }
    async verifyOtpAndComplete(tenantId, orderId, driverId, dto) {
        const order = await this.prisma.order.findFirst({
            where: { id: orderId, tenantId },
        });
        if (!order) {
            throw new common_1.NotFoundException(`Order ${orderId} not found`);
        }
        if (order.status !== client_1.OrderStatus.OUT_FOR_DELIVERY) {
            throw new common_1.BadRequestException(`Order ${orderId} is not in OUT_FOR_DELIVERY status (current: ${order.status})`);
        }
        const expectedOtp = this.otpStore.get(orderId);
        if (!expectedOtp || expectedOtp !== dto.otp) {
            this.logger.warn(`OTP verification failed for order ${orderId}. Provided: ${dto.otp}`);
            throw new common_1.BadRequestException('Invalid delivery OTP verification code');
        }
        const deliveredOrder = await this.ordersService.updateOrderStatus(tenantId, orderId, {
            status: client_1.OrderStatus.DELIVERED,
            note: `OTP verified successfully by driver ${driverId}`,
        }, driverId);
        this.otpStore.delete(orderId);
        this.eventEmitter.emit('order.delivered', {
            tenantId,
            orderId,
            driverId,
        });
        this.logger.log(`Order ${orderId} delivered successfully via OTP verification`);
        return {
            orderId: deliveredOrder.id,
            orderNumber: deliveredOrder.orderNumber,
            status: deliveredOrder.status,
            message: 'Delivery completed and OTP verified successfully',
        };
    }
    getStoredOtp(orderId) {
        return this.otpStore.get(orderId);
    }
    getOtpForOrder(tenantId, orderId) {
        const otp = this.otpStore.get(orderId);
        return { orderId, otp, hasOtp: !!otp };
    }
};
exports.DeliveryService = DeliveryService;
exports.DeliveryService = DeliveryService = DeliveryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        orders_service_1.OrdersService,
        event_emitter_1.EventEmitter2])
], DeliveryService);
//# sourceMappingURL=delivery.service.js.map
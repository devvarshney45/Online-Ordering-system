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
var PaymentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const event_emitter_1 = require("@nestjs/event-emitter");
const prisma_service_1 = require("../../common/prisma.service");
const client_1 = require("@prisma/client");
let PaymentsService = PaymentsService_1 = class PaymentsService {
    prisma;
    configService;
    eventEmitter;
    logger = new common_1.Logger(PaymentsService_1.name);
    isMock;
    constructor(prisma, configService, eventEmitter) {
        this.prisma = prisma;
        this.configService = configService;
        this.eventEmitter = eventEmitter;
        const stripeKey = this.configService.get('STRIPE_SECRET_KEY');
        this.isMock =
            !stripeKey || stripeKey.startsWith('mock_') || stripeKey === 'sk_test_placeholder';
        if (this.isMock) {
            this.logger.log('PaymentsService running in MOCK mode (Stripe API key not provided or test placeholder)');
        }
    }
    async createPaymentIntent(tenantId, dto) {
        const order = await this.prisma.order.findFirst({
            where: { id: dto.orderId, tenantId },
        });
        if (!order) {
            throw new common_1.NotFoundException(`Order ${dto.orderId} not found`);
        }
        if (order.paymentStatus === client_1.PaymentStatus.PAID) {
            throw new common_1.BadRequestException(`Order ${dto.orderId} is already paid`);
        }
        const amountInCents = Math.round(Number(order.totalAmount) * 100);
        const currency = (dto.currency ?? 'USD').toLowerCase();
        let paymentIntentId;
        let clientSecret;
        let status;
        if (this.isMock) {
            const timestamp = Date.now();
            paymentIntentId = `pi_mock_${timestamp}_${order.id.slice(0, 8)}`;
            clientSecret = `${paymentIntentId}_secret_${timestamp}`;
            status = 'requires_payment_method';
        }
        else {
            paymentIntentId = `pi_real_${Date.now()}`;
            clientSecret = `${paymentIntentId}_secret`;
            status = 'requires_payment_method';
        }
        await this.prisma.order.update({
            where: { id: order.id },
            data: { stripePaymentIntentId: paymentIntentId },
        });
        return {
            paymentIntentId,
            clientSecret,
            amount: amountInCents,
            currency: currency.toUpperCase(),
            status,
            orderId: order.id,
        };
    }
    async confirmPayment(tenantId, dto) {
        const order = await this.prisma.order.findFirst({
            where: { id: dto.orderId, tenantId },
        });
        if (!order) {
            throw new common_1.NotFoundException(`Order ${dto.orderId} not found`);
        }
        if (order.stripePaymentIntentId && order.stripePaymentIntentId !== dto.paymentIntentId) {
            throw new common_1.BadRequestException(`PaymentIntent ID mismatch for order ${dto.orderId}`);
        }
        const newOrderStatus = order.status === client_1.OrderStatus.PENDING ? client_1.OrderStatus.CONFIRMED : order.status;
        const updatedOrder = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.order.update({
                where: { id: order.id },
                data: {
                    paymentStatus: client_1.PaymentStatus.PAID,
                    status: newOrderStatus,
                },
            });
            await tx.orderStatusHistory.create({
                data: {
                    orderId: order.id,
                    status: newOrderStatus,
                    note: `Payment confirmed via Stripe Intent ${dto.paymentIntentId}`,
                },
            });
            return updated;
        });
        this.eventEmitter.emit('order.payment.succeeded', {
            tenantId,
            orderId: order.id,
            paymentIntentId: dto.paymentIntentId,
            totalAmount: Number(order.totalAmount),
        });
        if (order.status !== newOrderStatus) {
            this.eventEmitter.emit('order.status.changed', {
                tenantId,
                orderId: order.id,
                previousStatus: order.status,
                newStatus: newOrderStatus,
            });
        }
        return {
            orderId: updatedOrder.id,
            status: updatedOrder.status,
            paymentStatus: updatedOrder.paymentStatus,
        };
    }
    async handleWebhook(event) {
        this.logger.log(`Received Stripe Webhook event: ${event.type}`);
        const payload = event.data?.object;
        if (!payload) {
            return { received: true, processed: false };
        }
        const paymentIntentId = payload.id;
        const orderId = payload.metadata?.orderId;
        let order = null;
        if (orderId) {
            order = await this.prisma.order.findFirst({ where: { id: orderId } });
        }
        else if (paymentIntentId) {
            order = await this.prisma.order.findFirst({
                where: { stripePaymentIntentId: paymentIntentId },
            });
        }
        if (!order) {
            this.logger.warn(`Webhook: Order not found for PaymentIntent ${paymentIntentId}`);
            return { received: true, processed: false };
        }
        switch (event.type) {
            case 'payment_intent.succeeded': {
                const newOrderStatus = order.status === client_1.OrderStatus.PENDING ? client_1.OrderStatus.CONFIRMED : order.status;
                await this.prisma.$transaction(async (tx) => {
                    await tx.order.update({
                        where: { id: order.id },
                        data: {
                            paymentStatus: client_1.PaymentStatus.PAID,
                            status: newOrderStatus,
                        },
                    });
                    await tx.orderStatusHistory.create({
                        data: {
                            orderId: order.id,
                            status: newOrderStatus,
                            note: `Payment succeeded via Stripe Webhook (${paymentIntentId})`,
                        },
                    });
                });
                this.eventEmitter.emit('order.payment.succeeded', {
                    tenantId: order.tenantId,
                    orderId: order.id,
                    paymentIntentId,
                    totalAmount: Number(order.totalAmount),
                });
                this.logger.log(`Order ${order.id} marked as PAID via webhook`);
                return { received: true, processed: true };
            }
            case 'payment_intent.payment_failed': {
                await this.prisma.order.update({
                    where: { id: order.id },
                    data: { paymentStatus: client_1.PaymentStatus.FAILED },
                });
                this.eventEmitter.emit('order.payment.failed', {
                    tenantId: order.tenantId,
                    orderId: order.id,
                    paymentIntentId,
                });
                this.logger.warn(`Order ${order.id} payment FAILED via webhook`);
                return { received: true, processed: true };
            }
            default:
                this.logger.log(`Unhandled event type: ${event.type}`);
                return { received: true, processed: false };
        }
    }
    async getOrderPaymentStatus(tenantId, orderId) {
        const order = await this.prisma.order.findFirst({
            where: { id: orderId, tenantId },
            select: { id: true, paymentStatus: true, stripePaymentIntentId: true },
        });
        if (!order) {
            throw new common_1.NotFoundException(`Order ${orderId} not found`);
        }
        return {
            orderId: order.id,
            paymentStatus: order.paymentStatus,
            stripePaymentIntentId: order.stripePaymentIntentId,
        };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = PaymentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService,
        event_emitter_1.EventEmitter2])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map
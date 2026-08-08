"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const event_emitter_1 = require("@nestjs/event-emitter");
const payments_service_1 = require("./payments.service");
const prisma_service_1 = require("../../common/prisma.service");
const client_1 = require("@prisma/client");
describe('PaymentsService', () => {
    let service;
    let prismaMock;
    let eventEmitter;
    const tenantId = 'tenant-uuid-1';
    const orderId = 'order-uuid-1';
    const paymentIntentId = 'pi_mock_123456';
    const mockOrder = {
        id: orderId,
        tenantId,
        branchId: 'branch-1',
        userId: 'user-1',
        orderNumber: 'ORD-001',
        status: client_1.OrderStatus.PENDING,
        paymentStatus: client_1.PaymentStatus.UNPAID,
        type: 'TAKEAWAY',
        subtotal: '20.00',
        taxAmount: '2.00',
        discountAmount: '0.00',
        deliveryFee: '0.00',
        totalAmount: '22.00',
        notes: null,
        tableNumber: null,
        deliveryAddress: null,
        stripePaymentIntentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        completedAt: null,
    };
    beforeEach(async () => {
        prismaMock = {
            order: {
                findFirst: jest.fn(),
                update: jest.fn(),
            },
            orderStatusHistory: {
                create: jest.fn(),
            },
            $transaction: jest.fn((callback) => callback(prismaMock)),
        };
        const mockConfig = {
            get: jest.fn().mockReturnValue(undefined),
        };
        const mockEventEmitter = {
            emit: jest.fn(),
        };
        const module = await testing_1.Test.createTestingModule({
            providers: [
                payments_service_1.PaymentsService,
                { provide: prisma_service_1.PrismaService, useValue: prismaMock },
                { provide: config_1.ConfigService, useValue: mockConfig },
                { provide: event_emitter_1.EventEmitter2, useValue: mockEventEmitter },
            ],
        }).compile();
        service = module.get(payments_service_1.PaymentsService);
        eventEmitter = module.get(event_emitter_1.EventEmitter2);
    });
    describe('createPaymentIntent', () => {
        it('should create payment intent for UNPAID order', async () => {
            prismaMock.order.findFirst.mockResolvedValue(mockOrder);
            prismaMock.order.update.mockResolvedValue({
                ...mockOrder,
                stripePaymentIntentId: paymentIntentId,
            });
            const result = await service.createPaymentIntent(tenantId, { orderId });
            expect(result.orderId).toBe(orderId);
            expect(result.amount).toBe(2200);
            expect(result.currency).toBe('USD');
            expect(result.paymentIntentId).toMatch(/^pi_mock_/);
            expect(prismaMock.order.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: orderId } }));
        });
        it('should throw NotFoundException if order does not exist', async () => {
            prismaMock.order.findFirst.mockResolvedValue(null);
            await expect(service.createPaymentIntent(tenantId, { orderId })).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw BadRequestException if order is already PAID', async () => {
            prismaMock.order.findFirst.mockResolvedValue({
                ...mockOrder,
                paymentStatus: client_1.PaymentStatus.PAID,
            });
            await expect(service.createPaymentIntent(tenantId, { orderId })).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('confirmPayment', () => {
        it('should confirm payment and transition PENDING -> CONFIRMED', async () => {
            prismaMock.order.findFirst.mockResolvedValue({
                ...mockOrder,
                stripePaymentIntentId: paymentIntentId,
            });
            prismaMock.order.update.mockResolvedValue({
                ...mockOrder,
                paymentStatus: client_1.PaymentStatus.PAID,
                status: client_1.OrderStatus.CONFIRMED,
            });
            const result = await service.confirmPayment(tenantId, {
                orderId,
                paymentIntentId,
            });
            expect(result.paymentStatus).toBe(client_1.PaymentStatus.PAID);
            expect(result.status).toBe(client_1.OrderStatus.CONFIRMED);
            expect(eventEmitter.emit).toHaveBeenCalledWith('order.payment.succeeded', expect.any(Object));
            expect(eventEmitter.emit).toHaveBeenCalledWith('order.status.changed', expect.any(Object));
        });
        it('should throw BadRequestException if paymentIntentId mismatches', async () => {
            prismaMock.order.findFirst.mockResolvedValue({
                ...mockOrder,
                stripePaymentIntentId: 'pi_other_intent',
            });
            await expect(service.confirmPayment(tenantId, { orderId, paymentIntentId })).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('handleWebhook', () => {
        it('should handle payment_intent.succeeded event', async () => {
            prismaMock.order.findFirst.mockResolvedValue(mockOrder);
            const webhookEvent = {
                type: 'payment_intent.succeeded',
                data: {
                    object: {
                        id: paymentIntentId,
                        amount: 2200,
                        currency: 'usd',
                        status: 'succeeded',
                        metadata: { orderId },
                    },
                },
            };
            const result = await service.handleWebhook(webhookEvent);
            expect(result.processed).toBe(true);
            expect(eventEmitter.emit).toHaveBeenCalledWith('order.payment.succeeded', expect.any(Object));
        });
        it('should handle payment_intent.payment_failed event', async () => {
            prismaMock.order.findFirst.mockResolvedValue(mockOrder);
            const webhookEvent = {
                type: 'payment_intent.payment_failed',
                data: {
                    object: {
                        id: paymentIntentId,
                        amount: 2200,
                        currency: 'usd',
                        status: 'failed',
                        metadata: { orderId },
                    },
                },
            };
            const result = await service.handleWebhook(webhookEvent);
            expect(result.processed).toBe(true);
            expect(eventEmitter.emit).toHaveBeenCalledWith('order.payment.failed', expect.any(Object));
        });
    });
});
//# sourceMappingURL=payments.service.spec.js.map
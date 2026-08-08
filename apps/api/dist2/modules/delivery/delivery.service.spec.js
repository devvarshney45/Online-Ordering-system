"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const delivery_service_1 = require("./delivery.service");
const orders_service_1 = require("../orders/orders.service");
const prisma_service_1 = require("../../common/prisma.service");
const client_1 = require("@prisma/client");
describe('DeliveryService', () => {
    let service;
    let prismaMock;
    let ordersServiceMock;
    let eventEmitterMock;
    const tenantId = 'tenant-uuid-1';
    const orderId = 'order-uuid-1';
    const driverId = 'driver-uuid-1';
    const mockDeliveryOrder = {
        id: orderId,
        orderNumber: 'ORD-20260806-0001',
        tenantId,
        branchId: 'branch-1',
        status: client_1.OrderStatus.READY,
        type: client_1.OrderType.DELIVERY,
        deliveryAddress: { street: '123 Main St' },
        totalAmount: '25.50',
    };
    const mockDriver = {
        id: driverId,
        tenantId,
        role: client_1.UserRole.DELIVERY_DRIVER,
        firstName: 'Speedy',
        lastName: 'Gonzales',
    };
    beforeEach(async () => {
        prismaMock = {
            order: {
                findFirst: jest.fn(),
                findMany: jest.fn(),
            },
            user: {
                findFirst: jest.fn(),
            },
            deliveryOtp: {
                upsert: jest.fn(),
                findUnique: jest.fn(),
                update: jest.fn(),
            },
        };
        const mockOrdersService = {
            updateOrderStatus: jest.fn(),
        };
        const mockEventEmitter = {
            emit: jest.fn(),
        };
        const module = await testing_1.Test.createTestingModule({
            providers: [
                delivery_service_1.DeliveryService,
                { provide: prisma_service_1.PrismaService, useValue: prismaMock },
                { provide: orders_service_1.OrdersService, useValue: mockOrdersService },
                { provide: event_emitter_1.EventEmitter2, useValue: mockEventEmitter },
            ],
        }).compile();
        service = module.get(delivery_service_1.DeliveryService);
        ordersServiceMock = module.get(orders_service_1.OrdersService);
        eventEmitterMock = module.get(event_emitter_1.EventEmitter2);
    });
    describe('assignDriver', () => {
        it('should assign driver, generate 6-digit OTP, and update status to OUT_FOR_DELIVERY', async () => {
            prismaMock.order.findFirst.mockResolvedValue(mockDeliveryOrder);
            prismaMock.user.findFirst.mockResolvedValue(mockDriver);
            ordersServiceMock.updateOrderStatus.mockResolvedValue({
                ...mockDeliveryOrder,
                status: client_1.OrderStatus.OUT_FOR_DELIVERY,
            });
            const result = await service.assignDriver(tenantId, orderId, { driverId });
            expect(result.driverId).toBe(driverId);
            expect(result.otp).toHaveLength(6);
            expect(ordersServiceMock.updateOrderStatus).toHaveBeenCalledWith(tenantId, orderId, expect.objectContaining({ status: client_1.OrderStatus.OUT_FOR_DELIVERY }));
            expect(eventEmitterMock.emit).toHaveBeenCalledWith('order.delivery.assigned', expect.any(Object));
        });
        it('should throw NotFoundException if order does not exist', async () => {
            prismaMock.order.findFirst.mockResolvedValue(null);
            await expect(service.assignDriver(tenantId, orderId, { driverId })).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw BadRequestException if order is not DELIVERY', async () => {
            prismaMock.order.findFirst.mockResolvedValue({
                ...mockDeliveryOrder,
                type: client_1.OrderType.TAKEAWAY,
            });
            await expect(service.assignDriver(tenantId, orderId, { driverId })).rejects.toThrow(common_1.BadRequestException);
        });
        it('should throw NotFoundException if driver is not found or has invalid role', async () => {
            prismaMock.order.findFirst.mockResolvedValue(mockDeliveryOrder);
            prismaMock.user.findFirst.mockResolvedValue(null);
            await expect(service.assignDriver(tenantId, orderId, { driverId })).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('verifyOtpAndComplete', () => {
        it('should successfully verify valid OTP and update status to DELIVERED', async () => {
            prismaMock.order.findFirst.mockResolvedValue(mockDeliveryOrder);
            prismaMock.user.findFirst.mockResolvedValue(mockDriver);
            ordersServiceMock.updateOrderStatus.mockResolvedValue({
                ...mockDeliveryOrder,
                status: client_1.OrderStatus.OUT_FOR_DELIVERY,
            });
            const assigned = await service.assignDriver(tenantId, orderId, { driverId });
            const validOtp = assigned.otp;
            prismaMock.order.findFirst.mockResolvedValue({
                ...mockDeliveryOrder,
                status: client_1.OrderStatus.OUT_FOR_DELIVERY,
            });
            ordersServiceMock.updateOrderStatus.mockResolvedValue({
                ...mockDeliveryOrder,
                status: client_1.OrderStatus.DELIVERED,
            });
            const result = await service.verifyOtpAndComplete(tenantId, orderId, driverId, {
                otp: validOtp,
            });
            expect(result.status).toBe(client_1.OrderStatus.DELIVERED);
            expect(eventEmitterMock.emit).toHaveBeenCalledWith('order.delivered', expect.any(Object));
        });
        it('should throw BadRequestException on invalid OTP mismatch', async () => {
            prismaMock.order.findFirst.mockResolvedValue({
                ...mockDeliveryOrder,
                status: client_1.OrderStatus.OUT_FOR_DELIVERY,
            });
            await expect(service.verifyOtpAndComplete(tenantId, orderId, driverId, { otp: '000000' })).rejects.toThrow(common_1.BadRequestException);
        });
    });
});
//# sourceMappingURL=delivery.service.spec.js.map
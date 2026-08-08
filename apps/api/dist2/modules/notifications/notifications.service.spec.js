"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const notifications_service_1 = require("./notifications.service");
jest.mock('bullmq', () => {
    const mockAdd = jest.fn().mockResolvedValue({ id: 'job-1' });
    const mockClose = jest.fn().mockResolvedValue(undefined);
    const mockRun = jest.fn().mockResolvedValue(undefined);
    const mockOn = jest.fn();
    return {
        Queue: jest.fn().mockImplementation(() => ({
            add: mockAdd,
            close: mockClose,
        })),
        Worker: jest.fn().mockImplementation(() => ({
            on: mockOn,
            run: mockRun,
            close: mockClose,
        })),
    };
});
describe('NotificationsService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [notifications_service_1.NotificationsService],
        }).compile();
        service = module.get(notifications_service_1.NotificationsService);
        service.onModuleInit();
    });
    afterEach(async () => {
        await service.onModuleDestroy();
    });
    describe('handleOrderCreated', () => {
        it('should enqueue ORDER_CREATED notification', async () => {
            await expect(service.handleOrderCreated({
                tenantId: 'tenant-1',
                orderId: 'order-1',
                orderNumber: 'ORD-001',
            })).resolves.toBeUndefined();
        });
    });
    describe('handleOrderStatusChanged', () => {
        it('should enqueue ORDER_STATUS_CHANGED notification', async () => {
            await expect(service.handleOrderStatusChanged({
                tenantId: 'tenant-1',
                orderId: 'order-1',
                previousStatus: 'PENDING',
                newStatus: 'CONFIRMED',
            })).resolves.toBeUndefined();
        });
    });
    describe('handleOrderCancelled', () => {
        it('should enqueue ORDER_CANCELLED notification', async () => {
            await expect(service.handleOrderCancelled({
                tenantId: 'tenant-1',
                orderId: 'order-1',
            })).resolves.toBeUndefined();
        });
    });
    describe('handlePaymentSucceeded', () => {
        it('should enqueue PAYMENT_SUCCEEDED notification', async () => {
            await expect(service.handlePaymentSucceeded({
                tenantId: 'tenant-1',
                orderId: 'order-1',
                paymentIntentId: 'pi_mock_123',
                totalAmount: 25.5,
            })).resolves.toBeUndefined();
        });
    });
    describe('handleDeliveryAssigned', () => {
        it('should enqueue DELIVERY_ASSIGNED notification', async () => {
            await expect(service.handleDeliveryAssigned({
                tenantId: 'tenant-1',
                orderId: 'order-1',
                driverId: 'driver-1',
                otp: '582910',
            })).resolves.toBeUndefined();
        });
    });
    describe('handleOrderDelivered', () => {
        it('should enqueue ORDER_DELIVERED notification', async () => {
            await expect(service.handleOrderDelivered({
                tenantId: 'tenant-1',
                orderId: 'order-1',
                driverId: 'driver-1',
            })).resolves.toBeUndefined();
        });
    });
});
//# sourceMappingURL=notifications.service.spec.js.map
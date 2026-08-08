"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const kitchen_service_1 = require("./kitchen.service");
const orders_service_1 = require("../orders/orders.service");
const prisma_service_1 = require("../../common/prisma.service");
const client_1 = require("@prisma/client");
describe('KitchenService', () => {
    let service;
    let prismaMock;
    let ordersServiceMock;
    const tenantId = 'tenant-uuid-1';
    const branchId = 'branch-uuid-1';
    const orderId = 'order-uuid-1';
    const mockActiveOrder = {
        id: orderId,
        orderNumber: 'ORD-20260806-0001',
        tenantId,
        branchId,
        status: client_1.OrderStatus.CONFIRMED,
        type: 'TAKEAWAY',
        tableNumber: '5',
        createdAt: new Date(Date.now() - 600000),
        items: [
            {
                menuItemId: 'item-1',
                menuItemName: 'Burger Deluxe',
                quantity: 2,
                selectedOptions: [],
                notes: 'No onions',
            },
        ],
    };
    beforeEach(async () => {
        prismaMock = {
            order: {
                findMany: jest.fn(),
            },
        };
        const mockOrdersService = {
            updateOrderStatus: jest.fn(),
        };
        const module = await testing_1.Test.createTestingModule({
            providers: [
                kitchen_service_1.KitchenService,
                { provide: prisma_service_1.PrismaService, useValue: prismaMock },
                { provide: orders_service_1.OrdersService, useValue: mockOrdersService },
            ],
        }).compile();
        service = module.get(kitchen_service_1.KitchenService);
        ordersServiceMock = module.get(orders_service_1.OrdersService);
    });
    describe('getActiveTickets', () => {
        it('should return active tickets with calculated elapsedMinutes', async () => {
            prismaMock.order.findMany.mockResolvedValue([mockActiveOrder]);
            const tickets = await service.getActiveTickets(tenantId, branchId);
            expect(tickets).toHaveLength(1);
            expect(tickets[0].id).toBe(orderId);
            expect(tickets[0].elapsedMinutes).toBeGreaterThanOrEqual(9);
            expect(prismaMock.order.findMany).toHaveBeenCalledWith(expect.objectContaining({
                where: expect.objectContaining({
                    tenantId,
                    branchId,
                    status: { in: [client_1.OrderStatus.CONFIRMED, client_1.OrderStatus.PREPARING, client_1.OrderStatus.READY] },
                }),
            }));
        });
        it('should return empty list when no active tickets exist', async () => {
            prismaMock.order.findMany.mockResolvedValue([]);
            const tickets = await service.getActiveTickets(tenantId, branchId);
            expect(tickets).toEqual([]);
        });
    });
    describe('updateTicketStatus', () => {
        it('should delegate status update to OrdersService', async () => {
            const dto = { status: client_1.OrderStatus.PREPARING, note: 'Grilling burger' };
            ordersServiceMock.updateOrderStatus.mockResolvedValue({
                id: orderId,
                status: client_1.OrderStatus.PREPARING,
            });
            const result = await service.updateTicketStatus(tenantId, orderId, dto, 'user-1');
            expect(ordersServiceMock.updateOrderStatus).toHaveBeenCalledWith(tenantId, orderId, dto, 'user-1');
            expect(result.status).toBe(client_1.OrderStatus.PREPARING);
        });
    });
});
//# sourceMappingURL=kitchen.service.spec.js.map
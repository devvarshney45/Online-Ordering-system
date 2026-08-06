import { Test, TestingModule } from '@nestjs/testing';
import { KitchenService } from './kitchen.service';
import { OrdersService } from '../orders/orders.service';
import { PrismaService } from '../../common/prisma.service';
import { OrderStatus } from '@prisma/client';

describe('KitchenService', () => {
  let service: KitchenService;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let prismaMock: any;
  let ordersServiceMock: jest.Mocked<OrdersService>;

  const tenantId = 'tenant-uuid-1';
  const branchId = 'branch-uuid-1';
  const orderId = 'order-uuid-1';

  const mockActiveOrder = {
    id: orderId,
    orderNumber: 'ORD-20260806-0001',
    tenantId,
    branchId,
    status: OrderStatus.CONFIRMED,
    type: 'TAKEAWAY',
    tableNumber: '5',
    createdAt: new Date(Date.now() - 600000), // 10 minutes ago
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KitchenService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: OrdersService, useValue: mockOrdersService },
      ],
    }).compile();

    service = module.get<KitchenService>(KitchenService);
    ordersServiceMock = module.get(OrdersService);
  });

  describe('getActiveTickets', () => {
    it('should return active tickets with calculated elapsedMinutes', async () => {
      prismaMock.order.findMany.mockResolvedValue([mockActiveOrder]);

      const tickets = await service.getActiveTickets(tenantId, branchId);

      expect(tickets).toHaveLength(1);
      expect(tickets[0].id).toBe(orderId);
      expect(tickets[0].elapsedMinutes).toBeGreaterThanOrEqual(9);
      expect(prismaMock.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            tenantId,
            branchId,
            status: { in: [OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY] },
          }),
        }),
      );
    });

    it('should return empty list when no active tickets exist', async () => {
      prismaMock.order.findMany.mockResolvedValue([]);

      const tickets = await service.getActiveTickets(tenantId, branchId);

      expect(tickets).toEqual([]);
    });
  });

  describe('updateTicketStatus', () => {
    it('should delegate status update to OrdersService', async () => {
      const dto = { status: OrderStatus.PREPARING, note: 'Grilling burger' };
      ordersServiceMock.updateOrderStatus.mockResolvedValue({
        id: orderId,
        status: OrderStatus.PREPARING,
      } as never);

      const result = await service.updateTicketStatus(tenantId, orderId, dto, 'user-1');

      expect(ordersServiceMock.updateOrderStatus).toHaveBeenCalledWith(
        tenantId,
        orderId,
        dto,
        'user-1',
      );
      expect(result.status).toBe(OrderStatus.PREPARING);
    });
  });
});

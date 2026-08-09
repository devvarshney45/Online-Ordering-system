import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './orders.repository';
import { CartRepository } from '../cart/cart.repository';
import { InventoryService } from '../inventory/inventory.service';
import { PrismaService } from '../../common/prisma.service';
import { QrCodesService } from '../qr-codes/qr-codes.service';
import { AdminConfigService } from '../admin-config/admin-config.service';
import { OrderStatus, OrderType, RecordStatus, UserRole } from '@prisma/client';

describe('OrdersService', () => {
  let service: OrdersService;
  let ordersRepo: jest.Mocked<OrdersRepository>;
  let cartRepo: { clearCart: jest.Mock; };
  let inventoryService: jest.Mocked<InventoryService>;
  let prisma: jest.Mocked<PrismaService>;
  let qrCodesService: jest.Mocked<QrCodesService>;
  let eventEmitter: jest.Mocked<EventEmitter2>;

  const tenantId = 'tenant-uuid-1';
  const branchId = 'branch-uuid-1';
  const userId = 'user-uuid-1';
  const orderId = 'order-uuid-1';
  const menuItemId = 'item-uuid-1';

  const mockBranch = {
    id: branchId,
    tenantId,
    name: 'Main Branch',
    code: 'MAIN',
    address: '123 Main St',
    phone: '555-1234',
    email: 'branch@example.com',
    status: RecordStatus.ACTIVE,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  };

  const mockMenuItem = {
    id: menuItemId,
    tenantId,
    categoryId: 'cat-uuid-1',
    branchId: null,
    sku: 'SKU001',
    name: 'Burger Deluxe',
    description: 'A great burger',
    price: '10.00' as unknown as never,
    taxRate: '10.00' as unknown as never,
    prepTimeMinutes: 15,
    imageUrl: 'https://example.com/burger.jpg',
    isAvailable: true,
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false,
    status: RecordStatus.ACTIVE,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  };

  const mockOrder = {
    id: orderId,
    tenantId,
    branchId,
    userId,
    orderNumber: 'ORD-20260806-0001',
    status: OrderStatus.PENDING,
    paymentStatus: 'UNPAID' as never,
    type: OrderType.TAKEAWAY,
    subtotal: '10.00' as unknown as never,
    taxAmount: '1.00' as unknown as never,
    discountAmount: '0.00' as unknown as never,
    deliveryFee: '0.00' as unknown as never,
    totalAmount: '11.00' as unknown as never,
    notes: null,
    tableNumber: null,
    deliveryAddress: null,
    stripePaymentIntentId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    items: [],
    statusHistory: [],
    branch: { id: branchId, name: 'Main Branch', code: 'MAIN' },
    user: { id: userId, firstName: 'John', lastName: 'Doe', email: 'john@example.com' },
  };

  beforeEach(async () => {
    const mockOrdersRepo = {
      generateOrderNumber: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
      findMany: jest.fn(),
      updateStatus: jest.fn(),
    };

    const mockCartRepo = {
      clearCart: jest.fn(),
    };

    const mockInventoryService = {
      deductOrderInventory: jest.fn(),
    };

    const mockPrisma = {
      branch: {
        findFirst: jest.fn(),
      },
      menuItem: {
        findMany: jest.fn(),
      },
      order: {
        findMany: jest.fn(),
        count: jest.fn(),
      },
    };

    const mockEventEmitter = {
      emit: jest.fn(),
    };

    const mockQrCodesService = {
      validateForOrder: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: OrdersRepository, useValue: mockOrdersRepo },
        { provide: CartRepository, useValue: mockCartRepo },
        { provide: InventoryService, useValue: mockInventoryService },
        { provide: PrismaService, useValue: mockPrisma },
        { provide: QrCodesService, useValue: mockQrCodesService },
        { provide: EventEmitter2, useValue: mockEventEmitter },
        {
          provide: AdminConfigService,
          useValue: { isOrderingPaused: jest.fn().mockReturnValue(false) },
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    ordersRepo = module.get(OrdersRepository);
    cartRepo = module.get(CartRepository);
    inventoryService = module.get(InventoryService);
    prisma = module.get(PrismaService);
    qrCodesService = module.get(QrCodesService);
    eventEmitter = module.get(EventEmitter2);
  });

  describe('createOrder', () => {
    it('should create order successfully for TAKEAWAY', async () => {
      prisma.branch.findFirst = jest.fn().mockResolvedValue(mockBranch);
      prisma.menuItem.findMany = jest.fn().mockResolvedValue([mockMenuItem]);
      ordersRepo.generateOrderNumber.mockResolvedValue('ORD-20260806-0001');
      ordersRepo.create.mockResolvedValue(mockOrder as never);

      const dto = {
        branchId,
        type: OrderType.TAKEAWAY,
        items: [{ menuItemId, quantity: 1 }],
      };

      const result = await service.createOrder(tenantId, dto as never, userId);

      expect(result.id).toBe(orderId);
      expect(ordersRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          tenantId,
          branchId,
          userId,
          orderNumber: 'ORD-20260806-0001',
          subtotal: 10,
          taxAmount: 1,
          totalAmount: 11,
        }),
      );
      expect(eventEmitter.emit).toHaveBeenCalledWith('order.created', expect.any(Object));
    });

    it('should throw NotFoundException if branch does not exist', async () => {
      prisma.branch.findFirst = jest.fn().mockResolvedValue(null);

      await expect(
        service.createOrder(tenantId, {
          branchId,
          type: OrderType.TAKEAWAY,
          items: [{ menuItemId, quantity: 1 }],
        } as never),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if DELIVERY order lacks deliveryAddress', async () => {
      prisma.branch.findFirst = jest.fn().mockResolvedValue(mockBranch);

      await expect(
        service.createOrder(tenantId, {
          branchId,
          type: OrderType.DELIVERY,
          items: [{ menuItemId, quantity: 1 }],
        } as never),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if any menu item is missing/unavailable', async () => {
      prisma.branch.findFirst = jest.fn().mockResolvedValue(mockBranch);
      prisma.menuItem.findMany = jest.fn().mockResolvedValue([]); // item not found

      await expect(
        service.createOrder(tenantId, {
          branchId,
          type: OrderType.TAKEAWAY,
          items: [{ menuItemId, quantity: 1 }],
        } as never),
      ).rejects.toThrow(NotFoundException);
    });

    it('should validate an active QR code before creating an order', async () => {
      prisma.branch.findFirst = jest.fn().mockResolvedValue(mockBranch);
      prisma.menuItem.findMany = jest.fn().mockResolvedValue([mockMenuItem]);
      qrCodesService.validateForOrder.mockResolvedValue({
        id: 'qr-1',
        branchId,
        isActive: true,
      } as never);
      ordersRepo.generateOrderNumber.mockResolvedValue('ORD-20260806-0001');
      ordersRepo.create.mockResolvedValue(mockOrder as never);

      await service.createOrder(
        tenantId,
        {
          branchId,
          type: OrderType.DINE_IN,
          qrCodeId: 'qr-1',
          tableNumber: 'A1',
          items: [{ menuItemId, quantity: 1 }],
        } as never,
        userId,
      );

      expect(qrCodesService.validateForOrder).toHaveBeenCalledWith(tenantId, 'qr-1', branchId);
      expect(ordersRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ branchId, tableNumber: 'A1' }),
      );
      expect(eventEmitter.emit).toHaveBeenCalledWith(
        'order.created',
        expect.objectContaining({ branchId }),
      );
    });
  });

  describe('getOrder', () => {
    it('should return order for staff', async () => {
      ordersRepo.findById.mockResolvedValue(mockOrder as never);

      const result = await service.getOrder(tenantId, orderId, 'staff-id', UserRole.KITCHEN_STAFF);

      expect(result.id).toBe(orderId);
    });

    it('should throw ForbiddenException if CUSTOMER attempts to view another user order', async () => {
      ordersRepo.findById.mockResolvedValue(mockOrder as never);

      await expect(
        service.getOrder(tenantId, orderId, 'other-customer-id', UserRole.CUSTOMER),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if order does not exist', async () => {
      ordersRepo.findById.mockResolvedValue(null);

      await expect(service.getOrder(tenantId, orderId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('createOrder inventory integration', () => {
    it('should deduct inventory after successful order creation', async () => {
      prisma.branch.findFirst = jest.fn().mockResolvedValue(mockBranch);
      prisma.menuItem.findMany = jest.fn().mockResolvedValue([mockMenuItem]);
      ordersRepo.generateOrderNumber.mockResolvedValue('ORD-20260806-0001');
      ordersRepo.create.mockResolvedValue(mockOrder as never);
      inventoryService.deductOrderInventory.mockResolvedValue(undefined);

      const dto = {
        branchId,
        type: OrderType.TAKEAWAY,
        items: [{ menuItemId, quantity: 2 }],
      };

      const result = await service.createOrder(tenantId, dto as never, userId);

      expect(result.id).toBe(orderId);
      expect(inventoryService.deductOrderInventory).toHaveBeenCalledWith(tenantId, branchId, [
        { menuItemId, quantity: 2 },
      ]);
    });

    it('should not deduct inventory if order creation fails', async () => {
      prisma.branch.findFirst = jest.fn().mockResolvedValue(mockBranch);
      prisma.menuItem.findMany = jest.fn().mockResolvedValue([mockMenuItem]);
      ordersRepo.generateOrderNumber.mockResolvedValue('ORD-20260806-0001');
      ordersRepo.create.mockRejectedValue(new Error('create failed'));
      inventoryService.deductOrderInventory.mockClear();

      const dto = {
        branchId,
        type: OrderType.TAKEAWAY,
        items: [{ menuItemId, quantity: 1 }],
      };

      await expect(service.createOrder(tenantId, dto as never, userId)).rejects.toThrow('create failed');
      expect(inventoryService.deductOrderInventory).not.toHaveBeenCalled();
    });
  });

  describe('updateOrderStatus', () => {
    it('should transition PENDING -> CONFIRMED', async () => {
      ordersRepo.findById.mockResolvedValue(mockOrder as never);
      ordersRepo.updateStatus.mockResolvedValue({
        ...mockOrder,
        status: OrderStatus.CONFIRMED,
      } as never);

      const result = await service.updateOrderStatus(
        tenantId,
        orderId,
        { status: OrderStatus.CONFIRMED, note: 'Confirmed by kitchen' },
        userId,
      );

      expect(result.status).toBe(OrderStatus.CONFIRMED);
      expect(eventEmitter.emit).toHaveBeenCalledWith('order.status.changed', expect.any(Object));
    });

    it('should throw BadRequestException on invalid status transition (PENDING -> DELIVERED)', async () => {
      ordersRepo.findById.mockResolvedValue(mockOrder as never);

      await expect(
        service.updateOrderStatus(tenantId, orderId, { status: OrderStatus.DELIVERED }, userId),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('cancelOrder', () => {
    it('should cancel PENDING order', async () => {
      ordersRepo.findById.mockResolvedValue(mockOrder as never);
      ordersRepo.updateStatus.mockResolvedValue({
        ...mockOrder,
        status: OrderStatus.CANCELLED,
      } as never);

      const result = await service.cancelOrder(tenantId, orderId, userId, UserRole.CUSTOMER);

      expect(result.status).toBe(OrderStatus.CANCELLED);
      expect(eventEmitter.emit).toHaveBeenCalledWith('order.cancelled', expect.any(Object));
    });

    it('should throw BadRequestException when cancelling non-cancellable order (PREPARING)', async () => {
      ordersRepo.findById.mockResolvedValue({
        ...mockOrder,
        status: OrderStatus.PREPARING,
      } as never);

      await expect(
        service.cancelOrder(tenantId, orderId, userId, UserRole.CUSTOMER),
      ).rejects.toThrow(BadRequestException);
    });
  });
});

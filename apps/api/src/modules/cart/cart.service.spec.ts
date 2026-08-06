import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartRepository } from './cart.repository';
import { PrismaService } from '../../common/prisma.service';
import { RecordStatus } from '@prisma/client';

describe('CartService', () => {
  let service: CartService;
  let cartRepo: jest.Mocked<CartRepository>;
  let prisma: jest.Mocked<PrismaService>;

  const tenantId = 'tenant-uuid-1';
  const sessionId = 'session-uuid-1';
  const branchId = 'branch-uuid-1';
  const menuItemId = 'item-uuid-1';
  const cartItemId = 'cart-item-uuid-1';

  const mockMenuItem = {
    id: menuItemId,
    tenantId,
    categoryId: 'cat-uuid-1',
    branchId: null,
    sku: 'SKU001',
    name: 'Burger Deluxe',
    description: 'A great burger',
    price: '12.99' as unknown as never,
    taxRate: '8.00' as unknown as never,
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

  const mockCartItem = {
    id: cartItemId,
    cartSessionId: 'session-db-uuid-1',
    menuItemId,
    quantity: 2,
    unitPrice: '12.99' as unknown as never,
    selectedOptions: [],
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    menuItem: mockMenuItem,
  };

  const mockSession = {
    id: 'session-db-uuid-1',
    tenantId,
    branchId,
    userId: null,
    sessionId,
    expiresAt: new Date(Date.now() + 86400000),
    createdAt: new Date(),
    updatedAt: new Date(),
    items: [mockCartItem],
  };

  beforeEach(async () => {
    const mockCartRepo = {
      findOrCreateSession: jest.fn(),
      getSession: jest.fn(),
      addItem: jest.fn(),
      updateItem: jest.fn(),
      removeItem: jest.fn(),
      clearCart: jest.fn(),
    };

    const mockPrisma = {
      menuItem: {
        findFirst: jest.fn(),
      },
      menuItemOptionGroup: {
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        { provide: CartRepository, useValue: mockCartRepo },
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
    cartRepo = module.get(CartRepository);
    prisma = module.get(PrismaService);
  });

  describe('getCart', () => {
    it('should return cart response with totals', async () => {
      cartRepo.findOrCreateSession.mockResolvedValue(mockSession as never);

      const result = await service.getCart(tenantId, sessionId, branchId);

      expect(result.sessionId).toBe(sessionId);
      expect(result.tenantId).toBe(tenantId);
      expect(result.items).toHaveLength(1);
      expect(result.itemCount).toBe(2); // quantity = 2
      expect(result.subtotal).toBeGreaterThan(0);
    });

    it('should return empty cart for new session', async () => {
      const emptySession = { ...mockSession, items: [] };
      cartRepo.findOrCreateSession.mockResolvedValue(emptySession as never);

      const result = await service.getCart(tenantId, sessionId);

      expect(result.items).toHaveLength(0);
      expect(result.subtotal).toBe(0);
      expect(result.total).toBe(0);
    });
  });

  describe('addItem', () => {
    it('should add item to cart when available', async () => {
      prisma.menuItem.findFirst = jest.fn().mockResolvedValue(mockMenuItem);
      cartRepo.findOrCreateSession.mockResolvedValue({ ...mockSession, items: [] } as never);
      cartRepo.addItem.mockResolvedValue(mockCartItem as never);
      cartRepo.getSession.mockResolvedValue(mockSession as never);

      const dto = { menuItemId, quantity: 2 };
      const result = await service.addItem(tenantId, sessionId, dto as never, branchId);

      expect(prisma.menuItem.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ id: menuItemId, tenantId }) }),
      );
      expect(cartRepo.addItem).toHaveBeenCalled();
      expect(result.items).toHaveLength(1);
    });

    it('should throw NotFoundException when menu item does not exist', async () => {
      prisma.menuItem.findFirst = jest.fn().mockResolvedValue(null);

      await expect(
        service.addItem(tenantId, sessionId, { menuItemId, quantity: 1 } as never, branchId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when item is unavailable', async () => {
      prisma.menuItem.findFirst = jest.fn().mockResolvedValue({
        ...mockMenuItem,
        isAvailable: false,
      });

      await expect(
        service.addItem(tenantId, sessionId, { menuItemId, quantity: 1 } as never, branchId),
      ).rejects.toThrow(BadRequestException);
    });

    it('should include option surcharge in unit price', async () => {
      prisma.menuItem.findFirst = jest.fn().mockResolvedValue(mockMenuItem);
      prisma.menuItemOptionGroup.findMany = jest.fn().mockResolvedValue([
        {
          id: 'group-1',
          minSelect: 1,
          maxSelect: 1,
          name: 'Size',
          options: [{ id: 'opt-1', isAvailable: true }],
        },
      ]);
      cartRepo.findOrCreateSession.mockResolvedValue({ ...mockSession, items: [] } as never);
      cartRepo.addItem.mockResolvedValue(mockCartItem as never);
      cartRepo.getSession.mockResolvedValue(mockSession as never);

      const dto = {
        menuItemId,
        quantity: 1,
        selectedOptions: [
          {
            optionGroupId: 'group-1',
            optionId: 'opt-1',
            optionName: 'Large',
            additionalPrice: 2.0,
          },
        ],
      };

      await service.addItem(tenantId, sessionId, dto as never, branchId);

      // Unit price should be base + surcharge
      const expectedUnitPrice = Number(mockMenuItem.price) + 2.0;
      expect(cartRepo.addItem).toHaveBeenCalledWith(
        expect.any(String),
        menuItemId,
        1,
        expectedUnitPrice,
        dto.selectedOptions,
        undefined,
      );
    });
  });

  describe('updateItem', () => {
    it('should update item quantity', async () => {
      cartRepo.updateItem.mockResolvedValue(mockCartItem as never);
      cartRepo.getSession.mockResolvedValue(mockSession as never);

      const result = await service.updateItem(tenantId, sessionId, cartItemId, {
        quantity: 3,
      } as never);

      expect(cartRepo.updateItem).toHaveBeenCalled();
      expect(result.sessionId).toBe(sessionId);
    });

    it('should remove item when quantity is 0', async () => {
      cartRepo.removeItem.mockResolvedValue(true);
      cartRepo.getSession.mockResolvedValue({ ...mockSession, items: [] } as never);

      const result = await service.updateItem(tenantId, sessionId, cartItemId, {
        quantity: 0,
      } as never);

      expect(cartRepo.removeItem).toHaveBeenCalled();
      expect(result.items).toHaveLength(0);
    });

    it('should throw NotFoundException when item not in session', async () => {
      cartRepo.updateItem.mockResolvedValue(null);

      await expect(
        service.updateItem(tenantId, sessionId, cartItemId, { quantity: 2 } as never),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('removeItem', () => {
    it('should remove item from cart', async () => {
      cartRepo.removeItem.mockResolvedValue(true);
      cartRepo.getSession.mockResolvedValue({ ...mockSession, items: [] } as never);

      const result = await service.removeItem(tenantId, sessionId, cartItemId);

      expect(cartRepo.removeItem).toHaveBeenCalledWith(cartItemId, tenantId, sessionId);
      expect(result.items).toHaveLength(0);
    });

    it('should throw NotFoundException when item not found', async () => {
      cartRepo.removeItem.mockResolvedValue(false);

      await expect(service.removeItem(tenantId, sessionId, cartItemId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('clearCart', () => {
    it('should clear all items', async () => {
      cartRepo.clearCart.mockResolvedValue();

      await service.clearCart(tenantId, sessionId);

      expect(cartRepo.clearCart).toHaveBeenCalledWith(tenantId, sessionId);
    });
  });
});

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const cart_service_1 = require("./cart.service");
const cart_repository_1 = require("./cart.repository");
const prisma_service_1 = require("../../common/prisma.service");
const client_1 = require("@prisma/client");
describe('CartService', () => {
    let service;
    let cartRepo;
    let prisma;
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
        price: '12.99',
        taxRate: '8.00',
        prepTimeMinutes: 15,
        imageUrl: 'https://example.com/burger.jpg',
        isAvailable: true,
        isVegetarian: false,
        isVegan: false,
        isGlutenFree: false,
        status: client_1.RecordStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
    };
    const mockCartItem = {
        id: cartItemId,
        cartSessionId: 'session-db-uuid-1',
        menuItemId,
        quantity: 2,
        unitPrice: '12.99',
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
        const module = await testing_1.Test.createTestingModule({
            providers: [
                cart_service_1.CartService,
                { provide: cart_repository_1.CartRepository, useValue: mockCartRepo },
                { provide: prisma_service_1.PrismaService, useValue: mockPrisma },
            ],
        }).compile();
        service = module.get(cart_service_1.CartService);
        cartRepo = module.get(cart_repository_1.CartRepository);
        prisma = module.get(prisma_service_1.PrismaService);
    });
    describe('getCart', () => {
        it('should return cart response with totals', async () => {
            cartRepo.findOrCreateSession.mockResolvedValue(mockSession);
            const result = await service.getCart(tenantId, sessionId, branchId);
            expect(result.sessionId).toBe(sessionId);
            expect(result.tenantId).toBe(tenantId);
            expect(result.items).toHaveLength(1);
            expect(result.itemCount).toBe(2);
            expect(result.subtotal).toBeGreaterThan(0);
        });
        it('should return empty cart for new session', async () => {
            const emptySession = { ...mockSession, items: [] };
            cartRepo.findOrCreateSession.mockResolvedValue(emptySession);
            const result = await service.getCart(tenantId, sessionId);
            expect(result.items).toHaveLength(0);
            expect(result.subtotal).toBe(0);
            expect(result.total).toBe(0);
        });
    });
    describe('addItem', () => {
        it('should add item to cart when available', async () => {
            prisma.menuItem.findFirst = jest.fn().mockResolvedValue(mockMenuItem);
            cartRepo.findOrCreateSession.mockResolvedValue({ ...mockSession, items: [] });
            cartRepo.addItem.mockResolvedValue(mockCartItem);
            cartRepo.getSession.mockResolvedValue(mockSession);
            const dto = { menuItemId, quantity: 2 };
            const result = await service.addItem(tenantId, sessionId, dto, branchId);
            expect(prisma.menuItem.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ id: menuItemId, tenantId }) }));
            expect(cartRepo.addItem).toHaveBeenCalled();
            expect(result.items).toHaveLength(1);
        });
        it('should throw NotFoundException when menu item does not exist', async () => {
            prisma.menuItem.findFirst = jest.fn().mockResolvedValue(null);
            await expect(service.addItem(tenantId, sessionId, { menuItemId, quantity: 1 }, branchId)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw BadRequestException when item is unavailable', async () => {
            prisma.menuItem.findFirst = jest.fn().mockResolvedValue({
                ...mockMenuItem,
                isAvailable: false,
            });
            await expect(service.addItem(tenantId, sessionId, { menuItemId, quantity: 1 }, branchId)).rejects.toThrow(common_1.BadRequestException);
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
            cartRepo.findOrCreateSession.mockResolvedValue({ ...mockSession, items: [] });
            cartRepo.addItem.mockResolvedValue(mockCartItem);
            cartRepo.getSession.mockResolvedValue(mockSession);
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
            await service.addItem(tenantId, sessionId, dto, branchId);
            const expectedUnitPrice = Number(mockMenuItem.price) + 2.0;
            expect(cartRepo.addItem).toHaveBeenCalledWith(expect.any(String), menuItemId, 1, expectedUnitPrice, dto.selectedOptions, undefined);
        });
    });
    describe('updateItem', () => {
        it('should update item quantity', async () => {
            cartRepo.updateItem.mockResolvedValue(mockCartItem);
            cartRepo.getSession.mockResolvedValue(mockSession);
            const result = await service.updateItem(tenantId, sessionId, cartItemId, {
                quantity: 3,
            });
            expect(cartRepo.updateItem).toHaveBeenCalled();
            expect(result.sessionId).toBe(sessionId);
        });
        it('should remove item when quantity is 0', async () => {
            cartRepo.removeItem.mockResolvedValue(true);
            cartRepo.getSession.mockResolvedValue({ ...mockSession, items: [] });
            const result = await service.updateItem(tenantId, sessionId, cartItemId, {
                quantity: 0,
            });
            expect(cartRepo.removeItem).toHaveBeenCalled();
            expect(result.items).toHaveLength(0);
        });
        it('should throw NotFoundException when item not in session', async () => {
            cartRepo.updateItem.mockResolvedValue(null);
            await expect(service.updateItem(tenantId, sessionId, cartItemId, { quantity: 2 })).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('removeItem', () => {
        it('should remove item from cart', async () => {
            cartRepo.removeItem.mockResolvedValue(true);
            cartRepo.getSession.mockResolvedValue({ ...mockSession, items: [] });
            const result = await service.removeItem(tenantId, sessionId, cartItemId);
            expect(cartRepo.removeItem).toHaveBeenCalledWith(cartItemId, tenantId, sessionId);
            expect(result.items).toHaveLength(0);
        });
        it('should throw NotFoundException when item not found', async () => {
            cartRepo.removeItem.mockResolvedValue(false);
            await expect(service.removeItem(tenantId, sessionId, cartItemId)).rejects.toThrow(common_1.NotFoundException);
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
//# sourceMappingURL=cart.service.spec.js.map
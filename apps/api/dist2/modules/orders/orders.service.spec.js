"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const orders_service_1 = require("./orders.service");
const orders_repository_1 = require("./orders.repository");
const cart_repository_1 = require("../cart/cart.repository");
const prisma_service_1 = require("../../common/prisma.service");
const qr_codes_service_1 = require("../qr-codes/qr-codes.service");
const admin_config_service_1 = require("../admin-config/admin-config.service");
const client_1 = require("@prisma/client");
describe('OrdersService', () => {
    let service;
    let ordersRepo;
    let prisma;
    let qrCodesService;
    let eventEmitter;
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
        status: client_1.RecordStatus.ACTIVE,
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
        price: '10.00',
        taxRate: '10.00',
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
    const mockOrder = {
        id: orderId,
        tenantId,
        branchId,
        userId,
        orderNumber: 'ORD-20260806-0001',
        status: client_1.OrderStatus.PENDING,
        paymentStatus: 'UNPAID',
        type: client_1.OrderType.TAKEAWAY,
        subtotal: '10.00',
        taxAmount: '1.00',
        discountAmount: '0.00',
        deliveryFee: '0.00',
        totalAmount: '11.00',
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
        const module = await testing_1.Test.createTestingModule({
            providers: [
                orders_service_1.OrdersService,
                { provide: orders_repository_1.OrdersRepository, useValue: mockOrdersRepo },
                { provide: cart_repository_1.CartRepository, useValue: mockCartRepo },
                { provide: prisma_service_1.PrismaService, useValue: mockPrisma },
                { provide: qr_codes_service_1.QrCodesService, useValue: mockQrCodesService },
                { provide: event_emitter_1.EventEmitter2, useValue: mockEventEmitter },
                { provide: admin_config_service_1.AdminConfigService, useValue: { isOrderingPaused: jest.fn().mockReturnValue(false) } },
            ],
        }).compile();
        service = module.get(orders_service_1.OrdersService);
        ordersRepo = module.get(orders_repository_1.OrdersRepository);
        prisma = module.get(prisma_service_1.PrismaService);
        qrCodesService = module.get(qr_codes_service_1.QrCodesService);
        eventEmitter = module.get(event_emitter_1.EventEmitter2);
    });
    describe('createOrder', () => {
        it('should create order successfully for TAKEAWAY', async () => {
            prisma.branch.findFirst = jest.fn().mockResolvedValue(mockBranch);
            prisma.menuItem.findMany = jest.fn().mockResolvedValue([mockMenuItem]);
            ordersRepo.generateOrderNumber.mockResolvedValue('ORD-20260806-0001');
            ordersRepo.create.mockResolvedValue(mockOrder);
            const dto = {
                branchId,
                type: client_1.OrderType.TAKEAWAY,
                items: [{ menuItemId, quantity: 1 }],
            };
            const result = await service.createOrder(tenantId, dto, userId);
            expect(result.id).toBe(orderId);
            expect(ordersRepo.create).toHaveBeenCalledWith(expect.objectContaining({
                tenantId,
                branchId,
                userId,
                orderNumber: 'ORD-20260806-0001',
                subtotal: 10,
                taxAmount: 1,
                totalAmount: 11,
            }));
            expect(eventEmitter.emit).toHaveBeenCalledWith('order.created', expect.any(Object));
        });
        it('should throw NotFoundException if branch does not exist', async () => {
            prisma.branch.findFirst = jest.fn().mockResolvedValue(null);
            await expect(service.createOrder(tenantId, {
                branchId,
                type: client_1.OrderType.TAKEAWAY,
                items: [{ menuItemId, quantity: 1 }],
            })).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw BadRequestException if DELIVERY order lacks deliveryAddress', async () => {
            prisma.branch.findFirst = jest.fn().mockResolvedValue(mockBranch);
            await expect(service.createOrder(tenantId, {
                branchId,
                type: client_1.OrderType.DELIVERY,
                items: [{ menuItemId, quantity: 1 }],
            })).rejects.toThrow(common_1.BadRequestException);
        });
        it('should throw NotFoundException if any menu item is missing/unavailable', async () => {
            prisma.branch.findFirst = jest.fn().mockResolvedValue(mockBranch);
            prisma.menuItem.findMany = jest.fn().mockResolvedValue([]);
            await expect(service.createOrder(tenantId, {
                branchId,
                type: client_1.OrderType.TAKEAWAY,
                items: [{ menuItemId, quantity: 1 }],
            })).rejects.toThrow(common_1.NotFoundException);
        });
        it('should validate an active QR code before creating an order', async () => {
            prisma.branch.findFirst = jest.fn().mockResolvedValue(mockBranch);
            prisma.menuItem.findMany = jest.fn().mockResolvedValue([mockMenuItem]);
            qrCodesService.validateForOrder.mockResolvedValue({ id: 'qr-1', branchId, isActive: true });
            ordersRepo.generateOrderNumber.mockResolvedValue('ORD-20260806-0001');
            ordersRepo.create.mockResolvedValue(mockOrder);
            await service.createOrder(tenantId, {
                branchId,
                type: client_1.OrderType.DINE_IN,
                qrCodeId: 'qr-1',
                tableNumber: 'A1',
                items: [{ menuItemId, quantity: 1 }],
            }, userId);
            expect(qrCodesService.validateForOrder).toHaveBeenCalledWith(tenantId, 'qr-1', branchId);
            expect(ordersRepo.create).toHaveBeenCalledWith(expect.objectContaining({ branchId, tableNumber: 'A1' }));
            expect(eventEmitter.emit).toHaveBeenCalledWith('order.created', expect.objectContaining({ branchId }));
        });
    });
    describe('getOrder', () => {
        it('should return order for staff', async () => {
            ordersRepo.findById.mockResolvedValue(mockOrder);
            const result = await service.getOrder(tenantId, orderId, 'staff-id', client_1.UserRole.KITCHEN_STAFF);
            expect(result.id).toBe(orderId);
        });
        it('should throw ForbiddenException if CUSTOMER attempts to view another user order', async () => {
            ordersRepo.findById.mockResolvedValue(mockOrder);
            await expect(service.getOrder(tenantId, orderId, 'other-customer-id', client_1.UserRole.CUSTOMER)).rejects.toThrow(common_1.ForbiddenException);
        });
        it('should throw NotFoundException if order does not exist', async () => {
            ordersRepo.findById.mockResolvedValue(null);
            await expect(service.getOrder(tenantId, orderId)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('updateOrderStatus', () => {
        it('should transition PENDING -> CONFIRMED', async () => {
            ordersRepo.findById.mockResolvedValue(mockOrder);
            ordersRepo.updateStatus.mockResolvedValue({
                ...mockOrder,
                status: client_1.OrderStatus.CONFIRMED,
            });
            const result = await service.updateOrderStatus(tenantId, orderId, { status: client_1.OrderStatus.CONFIRMED, note: 'Confirmed by kitchen' }, userId);
            expect(result.status).toBe(client_1.OrderStatus.CONFIRMED);
            expect(eventEmitter.emit).toHaveBeenCalledWith('order.status.changed', expect.any(Object));
        });
        it('should throw BadRequestException on invalid status transition (PENDING -> DELIVERED)', async () => {
            ordersRepo.findById.mockResolvedValue(mockOrder);
            await expect(service.updateOrderStatus(tenantId, orderId, { status: client_1.OrderStatus.DELIVERED }, userId)).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('cancelOrder', () => {
        it('should cancel PENDING order', async () => {
            ordersRepo.findById.mockResolvedValue(mockOrder);
            ordersRepo.updateStatus.mockResolvedValue({
                ...mockOrder,
                status: client_1.OrderStatus.CANCELLED,
            });
            const result = await service.cancelOrder(tenantId, orderId, userId, client_1.UserRole.CUSTOMER);
            expect(result.status).toBe(client_1.OrderStatus.CANCELLED);
            expect(eventEmitter.emit).toHaveBeenCalledWith('order.cancelled', expect.any(Object));
        });
        it('should throw BadRequestException when cancelling non-cancellable order (PREPARING)', async () => {
            ordersRepo.findById.mockResolvedValue({
                ...mockOrder,
                status: client_1.OrderStatus.PREPARING,
            });
            await expect(service.cancelOrder(tenantId, orderId, userId, client_1.UserRole.CUSTOMER)).rejects.toThrow(common_1.BadRequestException);
        });
    });
});
//# sourceMappingURL=orders.service.spec.js.map
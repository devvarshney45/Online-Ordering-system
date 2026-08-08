"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const menu_controller_1 = require("./menu.controller");
const menu_service_1 = require("./menu.service");
const client_1 = require("@prisma/client");
describe('MenuController', () => {
    let controller;
    let service;
    const mockUserPayload = {
        sub: 'user-123',
        tenantId: 'tenant-123',
        email: 'admin@example.com',
        role: client_1.UserRole.TENANT_ADMIN,
    };
    beforeEach(async () => {
        const mockService = {
            createCategory: jest.fn(),
            getCategories: jest.fn(),
            getCategoryById: jest.fn(),
            reorderCategories: jest.fn(),
            updateCategory: jest.fn(),
            deleteCategory: jest.fn(),
            createMenuItem: jest.fn(),
            getMenuItems: jest.fn(),
            getMenuItemById: jest.fn(),
            updateAvailability: jest.fn(),
            updateMenuItem: jest.fn(),
            deleteMenuItem: jest.fn(),
            createOptionGroup: jest.fn(),
            updateOptionGroup: jest.fn(),
            deleteOptionGroup: jest.fn(),
            createOption: jest.fn(),
            updateOption: jest.fn(),
            deleteOption: jest.fn(),
            validateTenantContext: jest.fn((header, userTenant) => userTenant || header || 'tenant-123'),
        };
        const module = await testing_1.Test.createTestingModule({
            controllers: [menu_controller_1.MenuController],
            providers: [{ provide: menu_service_1.MenuService, useValue: mockService }],
        }).compile();
        controller = module.get(menu_controller_1.MenuController);
        service = module.get(menu_service_1.MenuService);
    });
    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
    describe('Category routes', () => {
        it('POST /categories should create a category', async () => {
            service.createCategory.mockResolvedValue({ id: 'cat-1', name: 'Burgers' });
            const result = await controller.createCategory(mockUserPayload, { name: 'Burgers' });
            expect(service.createCategory).toHaveBeenCalledWith('tenant-123', { name: 'Burgers' });
            expect(result.id).toBe('cat-1');
        });
        it('GET /categories should list categories with tenant context', async () => {
            service.getCategories.mockResolvedValue([{ id: 'cat-1', name: 'Burgers' }]);
            const result = await controller.getCategories('tenant-123');
            expect(service.validateTenantContext).toHaveBeenCalledWith('tenant-123', undefined);
            expect(result).toHaveLength(1);
        });
    });
    describe('Menu Item routes', () => {
        it('POST /items should create a menu item', async () => {
            const dto = { categoryId: 'cat-1', name: 'Smash Burger', price: 12.99 };
            service.createMenuItem.mockResolvedValue({ id: 'item-1', ...dto });
            const result = await controller.createMenuItem(mockUserPayload, dto);
            expect(service.createMenuItem).toHaveBeenCalledWith('tenant-123', dto);
            expect(result.id).toBe('item-1');
        });
        it('PATCH /items/:id/availability should update item availability', async () => {
            service.updateAvailability.mockResolvedValue({ id: 'item-1', isAvailable: false });
            const result = await controller.updateAvailability(mockUserPayload, 'item-1', {
                isAvailable: false,
            });
            expect(service.updateAvailability).toHaveBeenCalledWith('tenant-123', 'item-1', false);
            expect(result?.isAvailable).toBe(false);
        });
    });
});
//# sourceMappingURL=menu.controller.spec.js.map
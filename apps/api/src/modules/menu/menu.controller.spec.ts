import { Test, TestingModule } from '@nestjs/testing';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.service';
import { UserRole } from '@prisma/client';

describe('MenuController', () => {
  let controller: MenuController;
  let service: jest.Mocked<MenuService>;

  const mockUserPayload = {
    sub: 'user-123',
    tenantId: 'tenant-123',
    email: 'admin@example.com',
    role: UserRole.TENANT_ADMIN,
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

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MenuController],
      providers: [{ provide: MenuService, useValue: mockService }],
    }).compile();

    controller = module.get<MenuController>(MenuController);
    service = module.get(MenuService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('Category routes', () => {
    it('POST /categories should create a category', async () => {
      service.createCategory.mockResolvedValue({ id: 'cat-1', name: 'Burgers' } as any);

      const result = await controller.createCategory(mockUserPayload, { name: 'Burgers' });

      expect(service.createCategory).toHaveBeenCalledWith('tenant-123', { name: 'Burgers' });
      expect(result.id).toBe('cat-1');
    });

    it('GET /categories should list categories with tenant context', async () => {
      service.getCategories.mockResolvedValue([{ id: 'cat-1', name: 'Burgers' }] as any);

      const result = await controller.getCategories('tenant-123');

      expect(service.validateTenantContext).toHaveBeenCalledWith('tenant-123', undefined);
      expect(result).toHaveLength(1);
    });
  });

  describe('Menu Item routes', () => {
    it('POST /items should create a menu item', async () => {
      const dto = { categoryId: 'cat-1', name: 'Smash Burger', price: 12.99 };
      service.createMenuItem.mockResolvedValue({ id: 'item-1', ...dto } as any);

      const result = await controller.createMenuItem(mockUserPayload, dto);

      expect(service.createMenuItem).toHaveBeenCalledWith('tenant-123', dto);
      expect(result.id).toBe('item-1');
    });

    it('PATCH /items/:id/availability should update item availability', async () => {
      service.updateAvailability.mockResolvedValue({ id: 'item-1', isAvailable: false } as any);

      const result = await controller.updateAvailability(mockUserPayload, 'item-1', {
        isAvailable: false,
      });

      expect(service.updateAvailability).toHaveBeenCalledWith('tenant-123', 'item-1', false);
      expect(result?.isAvailable).toBe(false);
    });
  });
});

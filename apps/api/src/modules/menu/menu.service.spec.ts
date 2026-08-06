import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { MenuService } from './menu.service';
import { MenuRepository } from './menu.repository';
import { UserRole, RecordStatus } from '@prisma/client';

describe('MenuService', () => {
  let service: MenuService;
  let repository: jest.Mocked<MenuRepository>;

  const tenantId = 'tenant-uuid-1';
  const categoryId = 'cat-uuid-1';
  const itemId = 'item-uuid-1';
  const optionGroupId = 'group-uuid-1';

  beforeEach(async () => {
    const mockRepo = {
      createCategory: jest.fn(),
      findCategoryById: jest.fn(),
      findCategoryByName: jest.fn(),
      findCategories: jest.fn(),
      updateCategory: jest.fn(),
      softDeleteCategory: jest.fn(),
      reorderCategories: jest.fn(),
      createMenuItem: jest.fn(),
      findMenuItemById: jest.fn(),
      findMenuItemBySku: jest.fn(),
      findMenuItems: jest.fn(),
      updateMenuItem: jest.fn(),
      updateAvailability: jest.fn(),
      softDeleteMenuItem: jest.fn(),
      createOptionGroup: jest.fn(),
      findOptionGroupById: jest.fn(),
      updateOptionGroup: jest.fn(),
      deleteOptionGroup: jest.fn(),
      createOption: jest.fn(),
      findOptionById: jest.fn(),
      updateOption: jest.fn(),
      deleteOption: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [MenuService, { provide: MenuRepository, useValue: mockRepo }],
    }).compile();

    service = module.get<MenuService>(MenuService);
    repository = module.get(MenuRepository);
  });

  describe('Category Management', () => {
    it('should create a new category when name is unique', async () => {
      repository.findCategoryByName.mockResolvedValue(null);
      repository.createCategory.mockResolvedValue({
        id: categoryId,
        tenantId,
        name: 'Gourmet Burgers',
        description: 'Tasty burgers',
        displayOrder: 1,
        status: RecordStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      });

      const result = await service.createCategory(tenantId, {
        name: 'Gourmet Burgers',
        description: 'Tasty burgers',
      });

      expect(repository.findCategoryByName).toHaveBeenCalledWith(tenantId, 'Gourmet Burgers');
      expect(result.name).toBe('Gourmet Burgers');
    });

    it('should throw ConflictException on duplicate category name for same tenant', async () => {
      repository.findCategoryByName.mockResolvedValue({ id: 'existing-cat' } as any);

      await expect(service.createCategory(tenantId, { name: 'Gourmet Burgers' })).rejects.toThrow(
        ConflictException,
      );
    });

    it('should reorder categories within same tenant', async () => {
      repository.findCategoryById.mockResolvedValue({ id: categoryId } as any);
      repository.reorderCategories.mockResolvedValue([] as any);
      repository.findCategories.mockResolvedValue([{ id: categoryId, displayOrder: 2 }] as any);

      const result = await service.reorderCategories(tenantId, {
        categoryOrders: [{ id: categoryId, displayOrder: 2 }],
      });

      expect(repository.reorderCategories).toHaveBeenCalled();
      expect(result).toHaveLength(1);
    });
  });

  describe('Menu Item Management', () => {
    it('should create a menu item when category exists and SKU is unique', async () => {
      repository.findCategoryById.mockResolvedValue({ id: categoryId } as any);
      repository.findMenuItemBySku.mockResolvedValue(null);
      repository.createMenuItem.mockResolvedValue({
        id: itemId,
        tenantId,
        name: 'Smash Burger',
        sku: 'BURGER-001',
      } as any);

      const result = await service.createMenuItem(tenantId, {
        categoryId,
        name: 'Smash Burger',
        sku: 'BURGER-001',
        price: 12.99,
      });

      expect(result.name).toBe('Smash Burger');
    });

    it('should throw ConflictException when creating menu item with existing SKU', async () => {
      repository.findCategoryById.mockResolvedValue({ id: categoryId } as any);
      repository.findMenuItemBySku.mockResolvedValue({ id: 'existing-item' } as any);

      await expect(
        service.createMenuItem(tenantId, {
          categoryId,
          name: 'Smash Burger',
          sku: 'BURGER-001',
          price: 12.99,
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should list menu items with pagination and filters', async () => {
      repository.findMenuItems.mockResolvedValue({
        data: [{ id: itemId, name: 'Burger' }] as any,
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      });

      const result = await service.getMenuItems(
        tenantId,
        { page: 1, limit: 10 },
        UserRole.CUSTOMER,
      );

      expect(repository.findMenuItems).toHaveBeenCalledWith(
        tenantId,
        { page: 1, limit: 10 },
        true, // only active and available for CUSTOMER
      );
      expect(result.data).toHaveLength(1);
    });

    it('should toggle item availability', async () => {
      repository.findMenuItemById.mockResolvedValue({ id: itemId } as any);
      repository.updateAvailability.mockResolvedValue({ id: itemId, isAvailable: false } as any);

      const result = await service.updateAvailability(tenantId, itemId, false);

      expect(repository.updateAvailability).toHaveBeenCalledWith(tenantId, itemId, false);
      expect(result?.isAvailable).toBe(false);
    });
  });

  describe('Option Groups & Options Management', () => {
    it('should create an option group for an item', async () => {
      repository.findMenuItemById.mockResolvedValue({ id: itemId, tenantId } as any);
      repository.createOptionGroup.mockResolvedValue({
        id: optionGroupId,
        menuItemId: itemId,
        name: 'Extra Cheese',
        minSelect: 0,
        maxSelect: 2,
        isRequired: false,
      } as any);

      const result = await service.createOptionGroup(tenantId, itemId, {
        name: 'Extra Cheese',
        minSelect: 0,
        maxSelect: 2,
      });

      expect(result.name).toBe('Extra Cheese');
    });

    it('should throw BadRequestException if minSelect is greater than maxSelect', async () => {
      repository.findMenuItemById.mockResolvedValue({ id: itemId, tenantId } as any);

      await expect(
        service.createOptionGroup(tenantId, itemId, {
          name: 'Invalid Group',
          minSelect: 3,
          maxSelect: 1,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Tenant Context & Authorization Isolation', () => {
    it('should throw ForbiddenException if tenant header does not match authenticated user tenant', () => {
      expect(() => service.validateTenantContext('tenant-header-123', 'tenant-user-456')).toThrow(
        ForbiddenException,
      );
    });

    it('should validate tenant context correctly when headers and user match', () => {
      const resolved = service.validateTenantContext('tenant-123', 'tenant-123');
      expect(resolved).toBe('tenant-123');
    });
  });
});

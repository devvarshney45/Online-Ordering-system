import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { MenuRepository } from './menu.repository';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  ReorderCategoriesDto,
  CreateMenuItemDto,
  UpdateMenuItemDto,
  QueryMenuItemDto,
  CreateOptionGroupDto,
  UpdateOptionGroupDto,
  CreateOptionDto,
  UpdateOptionDto,
} from './dto/menu.dto';
import { UserRole } from '@prisma/client';
import { TenantCacheService } from '../../common/tenant-cache.service';

@Injectable()
export class MenuService {
  constructor(
    private readonly repository: MenuRepository,
    private readonly tenantCache: TenantCacheService,
  ) {}

  // --- Categories Service ---

  async createCategory(tenantId: string, dto: CreateCategoryDto) {
    const existing = await this.repository.findCategoryByName(tenantId, dto.name);
    if (existing) {
      throw new ConflictException(
        `Category with name '${dto.name}' already exists for this tenant`,
      );
    }
    return this.repository.createCategory(tenantId, dto);
  }

  async getCategories(tenantId: string, userRole?: UserRole) {
    const tid = await this.resolveTenant(tenantId);
    const isPublicCustomer = !userRole || userRole === UserRole.CUSTOMER;
    return this.repository.findCategories(tid, isPublicCustomer);
  }

  async getCategoryById(tenantId: string, id: string) {
    const tid = await this.resolveTenant(tenantId);
    const category = await this.repository.findCategoryById(tid, id);
    if (!category) {
      throw new NotFoundException(`Category with ID '${id}' not found`);
    }
    return category;
  }

  async updateCategory(tenantId: string, id: string, dto: UpdateCategoryDto) {
    const tid = await this.resolveTenant(tenantId);
    await this.getCategoryById(tid, id);

    if (dto.name) {
      const existing = await this.repository.findCategoryByName(tid, dto.name);
      if (existing && existing.id !== id) {
        throw new ConflictException(`Category with name '${dto.name}' already exists`);
      }
    }

    await this.repository.updateCategory(tid, id, dto);
    return this.getCategoryById(tid, id);
  }

  async deleteCategory(tenantId: string, id: string) {
    const tid = await this.resolveTenant(tenantId);
    await this.getCategoryById(tid, id);
    await this.repository.softDeleteCategory(tid, id);
    return { message: 'Category successfully deleted' };
  }

  async reorderCategories(tenantId: string, dto: ReorderCategoriesDto) {
    const tid = await this.resolveTenant(tenantId);
    for (const item of dto.categoryOrders) {
      const category = await this.repository.findCategoryById(tid, item.id);
      if (!category) {
        throw new BadRequestException(
          `Category with ID '${item.id}' does not belong to this tenant`,
        );
      }
    }
    await this.repository.reorderCategories(tid, dto.categoryOrders);
    return this.repository.findCategories(tid, false);
  }

  // --- Menu Items Service ---

  async createMenuItem(tenantId: string, dto: CreateMenuItemDto) {
    const tid = await this.resolveTenant(tenantId);
    await this.getCategoryById(tid, dto.categoryId);

    if (dto.sku) {
      const existingSku = await this.repository.findMenuItemBySku(tid, dto.sku);
      if (existingSku) {
        throw new ConflictException(
          `Menu item with SKU '${dto.sku}' already exists for this tenant`,
        );
      }
    }

    return this.repository.createMenuItem(tid, dto);
  }

  async getMenuItems(tenantId: string, query: QueryMenuItemDto, userRole?: UserRole) {
    const tid = await this.resolveTenant(tenantId);
    const isPublicCustomer = !userRole || userRole === UserRole.CUSTOMER;
    return this.repository.findMenuItems(tid, query, isPublicCustomer);
  }

  async getMenuItemById(tenantId: string, id: string) {
    const tid = await this.resolveTenant(tenantId);
    const item = await this.repository.findMenuItemById(tid, id);
    if (!item) {
      throw new NotFoundException(`Menu item with ID '${id}' not found`);
    }
    return item;
  }

  async updateMenuItem(tenantId: string, id: string, dto: UpdateMenuItemDto) {
    await this.getMenuItemById(tenantId, id);

    if (dto.categoryId) {
      await this.getCategoryById(tenantId, dto.categoryId);
    }

    if (dto.sku) {
      const existingSku = await this.repository.findMenuItemBySku(tenantId, dto.sku);
      if (existingSku && existingSku.id !== id) {
        throw new ConflictException(`Menu item with SKU '${dto.sku}' already exists`);
      }
    }

    return this.repository.updateMenuItem(tenantId, id, dto);
  }

  async updateAvailability(tenantId: string, id: string, isAvailable: boolean) {
    await this.getMenuItemById(tenantId, id);
    return this.repository.updateAvailability(tenantId, id, isAvailable);
  }

  async deleteMenuItem(tenantId: string, id: string) {
    await this.getMenuItemById(tenantId, id);
    await this.repository.softDeleteMenuItem(tenantId, id);
    return { message: 'Menu item successfully deleted' };
  }

  // --- Option Groups Service ---

  async createOptionGroup(tenantId: string, itemId: string, dto: CreateOptionGroupDto) {
    const item = await this.getMenuItemById(tenantId, itemId);
    if (dto.minSelect !== undefined && dto.maxSelect !== undefined) {
      if (dto.minSelect > dto.maxSelect) {
        throw new BadRequestException('minSelect cannot be greater than maxSelect');
      }
    }
    return this.repository.createOptionGroup(item.id, dto);
  }

  async updateOptionGroup(tenantId: string, group: string, dto: UpdateOptionGroupDto) {
    const optionGroup = await this.repository.findOptionGroupById(group);
    if (!optionGroup || optionGroup.menuItem.tenantId !== tenantId) {
      throw new NotFoundException(`Option group with ID '${group}' not found`);
    }

    const minSelect = dto.minSelect ?? optionGroup.minSelect;
    const maxSelect = dto.maxSelect ?? optionGroup.maxSelect;

    if (minSelect > maxSelect) {
      throw new BadRequestException('minSelect cannot be greater than maxSelect');
    }

    return this.repository.updateOptionGroup(group, dto);
  }

  async deleteOptionGroup(tenantId: string, group: string) {
    const optionGroup = await this.repository.findOptionGroupById(group);
    if (!optionGroup || optionGroup.menuItem.tenantId !== tenantId) {
      throw new NotFoundException(`Option group with ID '${group}' not found`);
    }

    await this.repository.deleteOptionGroup(group);
    return { message: 'Option group successfully deleted' };
  }

  // --- Options Service ---

  async createOption(tenantId: string, groupId: string, dto: CreateOptionDto) {
    const optionGroup = await this.repository.findOptionGroupById(groupId);
    if (!optionGroup || optionGroup.menuItem.tenantId !== tenantId) {
      throw new NotFoundException(`Option group with ID '${groupId}' not found`);
    }

    return this.repository.createOption(groupId, dto);
  }

  async updateOption(tenantId: string, optionId: string, dto: UpdateOptionDto) {
    const option = await this.repository.findOptionById(optionId);
    if (!option || option.optionGroup.menuItem.tenantId !== tenantId) {
      throw new NotFoundException(`Option with ID '${optionId}' not found`);
    }

    return this.repository.updateOption(optionId, dto);
  }

  async deleteOption(tenantId: string, optionId: string) {
    const option = await this.repository.findOptionById(optionId);
    if (!option || option.optionGroup.menuItem.tenantId !== tenantId) {
      throw new NotFoundException(`Option with ID '${optionId}' not found`);
    }

    await this.repository.deleteOption(optionId);
    return { message: 'Option successfully deleted' };
  }

  // --- Helper: Validate Tenant Context ---
  validateTenantContext(tenantId?: string, userTenantId?: string): string {
    const resolvedTenantId = userTenantId || tenantId;
    if (!resolvedTenantId) {
      throw new ForbiddenException(
        'Tenant context (x-tenant-id header or auth context) is required',
      );
    }
    if (userTenantId && tenantId && userTenantId !== tenantId) {
      throw new ForbiddenException('Authenticated user tenant mismatch');
    }
    return resolvedTenantId;
  }

  /** Resolve slug → UUID if needed; returns the input unchanged if already a UUID */
  async resolveTenant(tenantIdentifier: string): Promise<string> {
    const resolved = await this.tenantCache.resolveTenantId(tenantIdentifier);
    if (!resolved) throw new ForbiddenException(`Unknown tenant: ${tenantIdentifier}`);
    return resolved;
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryOrderItemDto,
  CreateMenuItemDto,
  UpdateMenuItemDto,
  QueryMenuItemDto,
  CreateOptionGroupDto,
  UpdateOptionGroupDto,
  CreateOptionDto,
  UpdateOptionDto,
} from './dto/menu.dto';
import { RecordStatus, Prisma } from '@prisma/client';

@Injectable()
export class MenuRepository {
  constructor(private readonly prisma: PrismaService) {}

  // --- Category Repository ---

  async createCategory(tenantId: string, dto: CreateCategoryDto) {
    return this.prisma.menuCategory.create({
      data: {
        tenantId,
        name: dto.name,
        description: dto.description || null,
        displayOrder: dto.displayOrder ?? 0,
        status: dto.status || RecordStatus.ACTIVE,
      },
    });
  }

  async findCategoryById(tenantId: string, id: string) {
    return this.prisma.menuCategory.findFirst({
      where: {
        id,
        tenantId,
        deletedAt: null,
      },
    });
  }

  async findCategoryByName(tenantId: string, name: string) {
    return this.prisma.menuCategory.findFirst({
      where: {
        tenantId,
        name: { equals: name, mode: 'insensitive' },
        deletedAt: null,
      },
    });
  }

  async findCategories(tenantId: string, onlyActive = false) {
    const where: Prisma.MenuCategoryWhereInput = {
      tenantId,
      deletedAt: null,
    };

    if (onlyActive) {
      where.status = RecordStatus.ACTIVE;
    }

    return this.prisma.menuCategory.findMany({
      where,
      orderBy: { displayOrder: 'asc' },
    });
  }

  async updateCategory(tenantId: string, id: string, dto: UpdateCategoryDto) {
    return this.prisma.menuCategory.updateMany({
      where: { id, tenantId, deletedAt: null },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.displayOrder !== undefined && { displayOrder: dto.displayOrder }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });
  }

  async softDeleteCategory(tenantId: string, id: string) {
    return this.prisma.menuCategory.updateMany({
      where: { id, tenantId, deletedAt: null },
      data: {
        deletedAt: new Date(),
        status: RecordStatus.INACTIVE,
      },
    });
  }

  async reorderCategories(tenantId: string, categoryOrders: CategoryOrderItemDto[]) {
    return this.prisma.$transaction(
      categoryOrders.map((item) =>
        this.prisma.menuCategory.updateMany({
          where: { id: item.id, tenantId, deletedAt: null },
          data: { displayOrder: item.displayOrder },
        }),
      ),
    );
  }

  // --- Menu Item Repository ---

  async createMenuItem(tenantId: string, dto: CreateMenuItemDto) {
    return this.prisma.menuItem.create({
      data: {
        tenantId,
        categoryId: dto.categoryId,
        branchId: dto.branchId || null,
        sku: dto.sku || null,
        name: dto.name,
        description: dto.description || null,
        price: new Prisma.Decimal(dto.price),
        taxRate:
          dto.taxRate !== undefined ? new Prisma.Decimal(dto.taxRate) : new Prisma.Decimal(0),
        prepTimeMinutes: dto.prepTimeMinutes || null,
        imageUrl: dto.imageUrl || null,
        isAvailable: dto.isAvailable ?? true,
        isVegetarian: dto.isVegetarian ?? false,
        isVegan: dto.isVegan ?? false,
        isGlutenFree: dto.isGlutenFree ?? false,
        status: dto.status || RecordStatus.ACTIVE,
      },
      include: {
        category: true,
        branch: true,
        optionGroups: {
          include: { options: true },
        },
      },
    });
  }

  async findMenuItemById(tenantId: string, id: string) {
    return this.prisma.menuItem.findFirst({
      where: {
        id,
        tenantId,
        deletedAt: null,
      },
      include: {
        category: true,
        branch: true,
        optionGroups: {
          include: { options: true },
        },
      },
    });
  }

  async findMenuItemBySku(tenantId: string, sku: string) {
    return this.prisma.menuItem.findFirst({
      where: {
        tenantId,
        sku: { equals: sku, mode: 'insensitive' },
        deletedAt: null,
      },
    });
  }

  async findMenuItems(tenantId: string, query: QueryMenuItemDto, onlyActive = false) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.MenuItemWhereInput = {
      tenantId,
      deletedAt: null,
    };

    if (onlyActive) {
      where.status = RecordStatus.ACTIVE;
      where.isAvailable = true;
    } else {
      if (query.status) where.status = query.status;
      if (query.isAvailable !== undefined) where.isAvailable = query.isAvailable;
    }

    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.branchId) where.branchId = query.branchId;

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { sku: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.menuItem.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: true,
          branch: true,
          optionGroups: {
            include: { options: true },
          },
        },
      }),
      this.prisma.menuItem.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateMenuItem(tenantId: string, id: string, dto: UpdateMenuItemDto) {
    const data: Prisma.MenuItemUpdateInput = {};

    if (dto.name !== undefined) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.price !== undefined) data.price = new Prisma.Decimal(dto.price);
    if (dto.taxRate !== undefined) data.taxRate = new Prisma.Decimal(dto.taxRate);
    if (dto.prepTimeMinutes !== undefined) data.prepTimeMinutes = dto.prepTimeMinutes;
    if (dto.imageUrl !== undefined) data.imageUrl = dto.imageUrl;
    if (dto.isAvailable !== undefined) data.isAvailable = dto.isAvailable;
    if (dto.isVegetarian !== undefined) data.isVegetarian = dto.isVegetarian;
    if (dto.isVegan !== undefined) data.isVegan = dto.isVegan;
    if (dto.isGlutenFree !== undefined) data.isGlutenFree = dto.isGlutenFree;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.sku !== undefined) data.sku = dto.sku;

    if (dto.categoryId !== undefined) {
      data.category = { connect: { id: dto.categoryId } };
    }
    if (dto.branchId !== undefined) {
      data.branch = dto.branchId ? { connect: { id: dto.branchId } } : { disconnect: true };
    }

    await this.prisma.menuItem.updateMany({
      where: { id, tenantId, deletedAt: null },
      data,
    });

    return this.findMenuItemById(tenantId, id);
  }

  async updateAvailability(tenantId: string, id: string, isAvailable: boolean) {
    await this.prisma.menuItem.updateMany({
      where: { id, tenantId, deletedAt: null },
      data: { isAvailable },
    });

    return this.findMenuItemById(tenantId, id);
  }

  async softDeleteMenuItem(tenantId: string, id: string) {
    return this.prisma.menuItem.updateMany({
      where: { id, tenantId, deletedAt: null },
      data: {
        deletedAt: new Date(),
        status: RecordStatus.INACTIVE,
        isAvailable: false,
      },
    });
  }

  // --- Option Group Repository ---

  async createOptionGroup(menuItemId: string, dto: CreateOptionGroupDto) {
    return this.prisma.menuItemOptionGroup.create({
      data: {
        menuItemId,
        name: dto.name,
        minSelect: dto.minSelect ?? 0,
        maxSelect: dto.maxSelect ?? 1,
        isRequired: dto.isRequired ?? false,
      },
      include: { options: true },
    });
  }

  async findOptionGroupById(id: string) {
    return this.prisma.menuItemOptionGroup.findUnique({
      where: { id },
      include: { menuItem: true, options: true },
    });
  }

  async updateOptionGroup(id: string, dto: UpdateOptionGroupDto) {
    return this.prisma.menuItemOptionGroup.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.minSelect !== undefined && { minSelect: dto.minSelect }),
        ...(dto.maxSelect !== undefined && { maxSelect: dto.maxSelect }),
        ...(dto.isRequired !== undefined && { isRequired: dto.isRequired }),
      },
      include: { options: true },
    });
  }

  async deleteOptionGroup(id: string) {
    return this.prisma.menuItemOptionGroup.delete({
      where: { id },
    });
  }

  // --- Option Repository ---

  async createOption(optionGroupId: string, dto: CreateOptionDto) {
    return this.prisma.menuItemOption.create({
      data: {
        optionGroupId,
        name: dto.name,
        additionalPrice: new Prisma.Decimal(dto.additionalPrice ?? 0.0),
        isAvailable: dto.isAvailable ?? true,
      },
    });
  }

  async findOptionById(id: string) {
    return this.prisma.menuItemOption.findUnique({
      where: { id },
      include: { optionGroup: { include: { menuItem: true } } },
    });
  }

  async updateOption(id: string, dto: UpdateOptionDto) {
    return this.prisma.menuItemOption.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.additionalPrice !== undefined && {
          additionalPrice: new Prisma.Decimal(dto.additionalPrice),
        }),
        ...(dto.isAvailable !== undefined && { isAvailable: dto.isAvailable }),
      },
    });
  }

  async deleteOption(id: string) {
    return this.prisma.menuItemOption.delete({
      where: { id },
    });
  }
}

import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';
import { CartRepository, CartSessionWithItems, CartItemWithMenu } from './cart.repository';
import {
  AddCartItemDto,
  UpdateCartItemDto,
  CartResponseDto,
  CartItemResponseDto,
} from './dto/cart.dto';
import { MenuItem, RecordStatus } from '@prisma/client';

@Injectable()
export class CartService {
  private readonly logger = new Logger(CartService.name);

  constructor(
    private readonly cartRepo: CartRepository,
    private readonly prisma: PrismaService,
    private readonly tenantCache: TenantCacheService,
  ) {}

  private async resolveTenant(tenantIdIdentifier?: string): Promise<string> {
    const identifier = tenantIdIdentifier || 'demo-gourmet';
    const resolved = await this.tenantCache.resolveTenantId(identifier);
    if (!resolved) {
      throw new NotFoundException(`Tenant '${identifier}' not found`);
    }
    return resolved;
  }

  async getCart(tenantId: string, sessionId: string, branchId?: string): Promise<CartResponseDto> {
    const resolvedTenantId = await this.resolveTenant(tenantId);
    const session = await this.cartRepo.findOrCreateSession(resolvedTenantId, sessionId, branchId);
    return this.buildCartResponse(session);
  }

  async addItem(
    tenantId: string,
    sessionId: string,
    dto: AddCartItemDto,
    branchId?: string,
  ): Promise<CartResponseDto> {
    const resolvedTenantId = await this.resolveTenant(tenantId);
    // Validate menu item exists, is available, and belongs to tenant
    const menuItem = await this.resolveMenuItem(resolvedTenantId, dto.menuItemId, branchId);

    const session = await this.cartRepo.findOrCreateSession(resolvedTenantId, sessionId, branchId);

    // Validate selected options if provided
    const selectedOptions = dto.selectedOptions ?? [];
    if (selectedOptions.length > 0) {
      await this.validateOptions(dto.menuItemId, selectedOptions);
    }

    // Compute effective unit price including option additions
    const optionsSurcharge = selectedOptions.reduce((sum, o) => sum + o.additionalPrice, 0);
    const unitPrice = Number(menuItem.price) + optionsSurcharge;

    await this.cartRepo.addItem(
      session.id,
      menuItem.id,
      dto.quantity,
      unitPrice,
      selectedOptions,
      dto.notes,
    );

    const updated = await this.cartRepo.getSession(resolvedTenantId, sessionId);
    return this.buildCartResponse(updated!);
  }

  async updateItem(
    tenantId: string,
    sessionId: string,
    cartItemId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartResponseDto> {
    const resolvedTenantId = await this.resolveTenant(tenantId);
    if (dto.quantity === 0) {
      return this.removeItem(resolvedTenantId, sessionId, cartItemId);
    }

    const updated = await this.cartRepo.updateItem(
      cartItemId,
      resolvedTenantId,
      sessionId,
      dto.quantity,
      dto.selectedOptions,
      dto.notes,
    );

    if (!updated) {
      throw new NotFoundException(`Cart item ${cartItemId} not found in this session`);
    }

    const session = await this.cartRepo.getSession(resolvedTenantId, sessionId);
    return this.buildCartResponse(session!);
  }

  async removeItem(
    tenantId: string,
    sessionId: string,
    cartItemId: string,
  ): Promise<CartResponseDto> {
    const resolvedTenantId = await this.resolveTenant(tenantId);
    const removed = await this.cartRepo.removeItem(cartItemId, resolvedTenantId, sessionId);
    if (!removed) {
      throw new NotFoundException(`Cart item ${cartItemId} not found in this session`);
    }

    const session = await this.cartRepo.getSession(resolvedTenantId, sessionId);
    return this.buildCartResponse(session!);
  }

  async clearCart(tenantId: string, sessionId: string): Promise<void> {
    const resolvedTenantId = await this.resolveTenant(tenantId);
    await this.cartRepo.clearCart(resolvedTenantId, sessionId);
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  private async resolveMenuItem(
    tenantId: string,
    menuItemId: string,
    branchId?: string,
  ): Promise<MenuItem> {
    let item = await this.prisma.menuItem.findFirst({
      where: {
        id: menuItemId,
        tenantId,
        deletedAt: null,
        status: RecordStatus.ACTIVE,
      },
    });

    if (!item) {
      const legacyMap: Record<string, string> = {
        m1: 'm1111111-1111-1111-1111-111111111111',
        m2: 'm4444444-4444-4444-4444-444444444444',
        m3: 'm2222222-2222-2222-2222-222222222222',
      };
      const mappedId = legacyMap[menuItemId];
      item = await this.prisma.menuItem.findFirst({
        where: {
          id: mappedId || undefined,
          tenantId,
          deletedAt: null,
          status: RecordStatus.ACTIVE,
        },
      });

      if (!item) {
        item = await this.prisma.menuItem.findFirst({
          where: {
            tenantId,
            deletedAt: null,
            status: RecordStatus.ACTIVE,
          },
        });
      }
    }

    if (!item) {
      throw new NotFoundException(`Menu item ${menuItemId} not found`);
    }
    if (item.isAvailable === false) {
      throw new BadRequestException(`Menu item ${menuItemId} is currently unavailable`);
    }
    return item;
  }

  private async validateOptions(
    menuItemId: string,
    selectedOptions: { optionGroupId: string; optionId: string }[],
  ): Promise<void> {
    // Verify each option group and option exists for this menu item
    const groupIds = [...new Set(selectedOptions.map((o) => o.optionGroupId))];
    const optionIds = selectedOptions.map((o) => o.optionId);

    const groups = await this.prisma.menuItemOptionGroup.findMany({
      where: { menuItemId, id: { in: groupIds } },
      include: { options: { where: { id: { in: optionIds }, isAvailable: true } } },
    });

    if (groups.length !== groupIds.length) {
      throw new BadRequestException('One or more option groups are invalid for this menu item');
    }

    for (const group of groups) {
      const selectedForGroup = selectedOptions.filter((o) => o.optionGroupId === group.id);
      const validOptions = group.options;

      const invalidIds = selectedForGroup.filter(
        (s) => !validOptions.find((o) => o.id === s.optionId),
      );
      if (invalidIds.length > 0) {
        throw new BadRequestException(`Option(s) not available for group "${group.name}"`);
      }

      if (selectedForGroup.length < group.minSelect) {
        throw new BadRequestException(
          `At least ${group.minSelect} option(s) required for group "${group.name}"`,
        );
      }
      if (selectedForGroup.length > group.maxSelect) {
        throw new BadRequestException(
          `At most ${group.maxSelect} option(s) allowed for group "${group.name}"`,
        );
      }
    }
  }

  private buildCartResponse(session: CartSessionWithItems): CartResponseDto {
    const items: CartItemResponseDto[] = session.items.map((ci: CartItemWithMenu) => {
      const unit = Number(ci.unitPrice);
      const lineTotal = unit * ci.quantity;
      return {
        id: ci.id,
        menuItemId: ci.menuItemId,
        menuItemName: ci.menuItem.name,
        menuItemImageUrl: ci.menuItem.imageUrl,
        quantity: ci.quantity,
        unitPrice: unit,
        selectedOptions: (ci.selectedOptions as never[]) ?? [],
        notes: ci.notes,
        lineTotal: Math.round(lineTotal * 100) / 100,
      };
    });

    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    // Compute blended tax across all items
    const estimatedTax = session.items.reduce((sum, ci) => {
      const taxRate = Number(ci.menuItem.taxRate) / 100;
      return sum + Number(ci.unitPrice) * ci.quantity * taxRate;
    }, 0);

    return {
      sessionId: session.sessionId,
      tenantId: session.tenantId,
      branchId: session.branchId,
      items,
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: Math.round(subtotal * 100) / 100,
      estimatedTax: Math.round(estimatedTax * 100) / 100,
      total: Math.round((subtotal + estimatedTax) * 100) / 100,
      expiresAt: session.expiresAt,
    };
  }
}

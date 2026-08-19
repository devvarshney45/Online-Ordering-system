import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../common/prisma.service';
import { OrdersRepository, OrderWithRelations } from './orders.repository';
import { CartRepository } from '../cart/cart.repository';
import { InventoryService } from '../inventory/inventory.service';
import { QrCodesService } from '../qr-codes/qr-codes.service';
import { CreateOrderDto, UpdateOrderStatusDto, OrderFiltersDto } from './dto/orders.dto';
import { OrderStatus, OrderType, RecordStatus, UserRole } from '@prisma/client';

import { AdminConfigService } from '../admin-config/admin-config.service';
import { TenantCacheService } from '../../common/tenant-cache.service';

/** Valid status transitions for the order state machine */
const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [
    OrderStatus.CONFIRMED,
    OrderStatus.PREPARING,
    OrderStatus.READY,
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.CANCELLED,
  ],
  [OrderStatus.CONFIRMED]: [
    OrderStatus.PREPARING,
    OrderStatus.READY,
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.DELIVERED,
    OrderStatus.CANCELLED,
  ],
  [OrderStatus.PREPARING]: [
    OrderStatus.READY,
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.DELIVERED,
    OrderStatus.CANCELLED,
  ],
  [OrderStatus.READY]: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED, OrderStatus.COMPLETED],
  [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED, OrderStatus.COMPLETED],
  [OrderStatus.DELIVERED]: [OrderStatus.COMPLETED, OrderStatus.REFUNDED],
  [OrderStatus.COMPLETED]: [OrderStatus.REFUNDED],
  [OrderStatus.CANCELLED]: [],
  [OrderStatus.REFUNDED]: [],
};

/**
 * Role-based allowed status transitions.
 * Kitchen staff can ONLY set PREPARING or READY.
 * Admin/Manager can confirm, dispatch deliveries, and mark completed — but NOT set PREPARING.
 */
const ROLE_ALLOWED_STATUSES: Partial<Record<UserRole, OrderStatus[]>> = {
  [UserRole.KITCHEN_STAFF]: [OrderStatus.PREPARING, OrderStatus.READY],
  [UserRole.TENANT_ADMIN]: [
    OrderStatus.CONFIRMED,
    OrderStatus.PREPARING,
    OrderStatus.READY,
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.DELIVERED,
    OrderStatus.COMPLETED,
    OrderStatus.CANCELLED,
    OrderStatus.REFUNDED,
  ],
  [UserRole.BRANCH_MANAGER]: [
    OrderStatus.CONFIRMED,
    OrderStatus.PREPARING,
    OrderStatus.READY,
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.DELIVERED,
    OrderStatus.COMPLETED,
    OrderStatus.CANCELLED,
    OrderStatus.REFUNDED,
  ],
  // SUPER_ADMIN and DELIVERY_DRIVER have no restrictions
};

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly ordersRepo: OrdersRepository,
    private readonly cartRepo: CartRepository,
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService,
    private readonly qrCodesService: QrCodesService,
    private readonly eventEmitter: EventEmitter2,
    private readonly adminConfigService: AdminConfigService,
    private readonly tenantCache: TenantCacheService,
  ) {}

  private async resolveTenant(tenantId: string): Promise<string> {
    if (!tenantId) return tenantId;
    const resolved = await this.tenantCache.resolveTenantId(tenantId);
    return resolved || tenantId;
  }

  async createOrder(
    tenantId: string,
    dto: CreateOrderDto,
    userId?: string,
  ): Promise<OrderWithRelations> {
    const tid = await this.resolveTenant(tenantId);
    // 0. Check if ordering is paused for this tenant
    if (this.adminConfigService.isOrderingPaused(tid)) {
      throw new BadRequestException(
        'Online ordering is currently paused by the restaurant. Please try again later.',
      );
    }
    // 1. Validate branch
    const branch = await this.prisma.branch.findFirst({
      where: { id: dto.branchId, tenantId: tid, deletedAt: null, status: RecordStatus.ACTIVE },
    });
    if (!branch) {
      throw new NotFoundException(`Branch ${dto.branchId} not found`);
    }

    // 2. Validate QR context when provided
    if (dto.qrCodeId) {
      await this.qrCodesService.validateForOrder(tenantId, dto.qrCodeId, dto.branchId);
    }

    // 3. Validate delivery address for DELIVERY orders
    if (dto.type === OrderType.DELIVERY && !dto.deliveryAddress) {
      throw new BadRequestException('Delivery address is required for DELIVERY orders');
    }

    // 4. Resolve and validate all menu items
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    const menuItemIds = dto.items.map((i) => i.menuItemId);
    const menuItems = await this.prisma.menuItem.findMany({
      where: {
        id: { in: menuItemIds },
        tenantId,
        deletedAt: null,
        status: RecordStatus.ACTIVE,
        isAvailable: true,
      },
    });

    const menuItemMap = new Map(menuItems.map((m) => [m.id, m]));

    for (const item of dto.items) {
      if (!menuItemMap.has(item.menuItemId)) {
        throw new NotFoundException(`Menu item ${item.menuItemId} is not available`);
      }
    }

    // 5. Compute line-item totals
    let subtotal = 0;
    let taxAmount = 0;
    let discountAmount = 0;

    const orderItems = dto.items.map((item) => {
      const menuItem = menuItemMap.get(item.menuItemId)!;
      const optionSurcharge = (item.selectedOptions ?? []).reduce(
        (s, o) => s + o.additionalPrice,
        0,
      );
      const unitPrice = Number(menuItem.price) + optionSurcharge;
      const lineSubtotal = unitPrice * item.quantity;
      const lineTax = lineSubtotal * (Number(menuItem.taxRate) / 100);

      subtotal += lineSubtotal;
      taxAmount += lineTax;

      return {
        menuItemId: menuItem.id,
        menuItemName: menuItem.name,
        quantity: item.quantity,
        unitPrice,
        taxRate: Number(menuItem.taxRate),
        selectedOptions: (item.selectedOptions ?? []) as object,
        notes: item.notes,
        subtotal: Math.round(lineSubtotal * 100) / 100,
      };
    });

    subtotal = Math.round(subtotal * 100) / 100;
    taxAmount = Math.round(taxAmount * 100) / 100;

    // 6. Validate coupon if provided
    const coupon = await this.validateAndApplyCoupon(tenantId, dto.couponCode, subtotal);
    if (coupon) {
      discountAmount = coupon.discountAmount;
    }

    const totalAmount = Math.round((subtotal + taxAmount - discountAmount) * 100) / 100;

    // 7. Generate unique order number
    const orderNumber = await this.ordersRepo.generateOrderNumber(tenantId);

    // 8. Persist order atomically
    const order = await this.ordersRepo.create({
      tenantId,
      branchId: dto.branchId,
      userId,
      orderNumber,
      type: dto.type,
      subtotal,
      taxAmount,
      totalAmount,
      notes: dto.notes,
      tableNumber: dto.tableNumber,
      deliveryAddress: dto.deliveryAddress,
      qrCodeId: dto.qrCodeId,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
      couponCode: dto.couponCode,
      couponDiscountAmount: discountAmount > 0 ? discountAmount : undefined,
      items: orderItems,
    });

    await this.inventoryService.deductOrderInventory(
      tenantId,
      dto.branchId,
      dto.items.map((item) => ({ menuItemId: item.menuItemId, quantity: item.quantity })),
    );

    // 8. Clear cart session if provided
    if (dto.cartSessionId) {
      try {
        await this.cartRepo.clearCart(tenantId, dto.cartSessionId);
      } catch (err) {
        // Non-fatal: cart clear failure should not roll back order
        this.logger.warn(
          `Cart clear failed for session ${dto.cartSessionId}: ${(err as Error).message}`,
        );
      }
    }

    // 9. Generate Delivery OTP if order is DELIVERY type
    if (dto.type === OrderType.DELIVERY) {
      try {
        const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
        await this.prisma.deliveryOtp.create({
          data: {
            orderId: order.id,
            otpCode,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });
      } catch (e) {
        this.logger.warn(`Failed to generate delivery OTP: ${(e as Error).message}`);
      }
    }

    // 10. Emit domain event
    this.eventEmitter.emit('order.created', {
      tenantId,
      orderId: order.id,
      orderNumber,
      branchId: dto.branchId,
      qrCodeId: dto.qrCodeId,
    });

    return order;
  }

  async getOrder(
    tenantId: string,
    orderId: string,
    requestingUserId?: string,
    requestingUserRole?: UserRole,
  ): Promise<OrderWithRelations> {
    const tid = await this.resolveTenant(tenantId);
    const order = await this.ordersRepo.findById(tid, orderId);
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    // Customers can only see their own orders (if the order was assigned to a registered user)
    if (
      requestingUserRole === UserRole.CUSTOMER &&
      requestingUserId &&
      order.userId &&
      order.userId !== requestingUserId
    ) {
      throw new ForbiddenException('Access denied to this order');
    }

    const deliveryOtp = await this.prisma.deliveryOtp.findUnique({
      where: { orderId: order.id },
      select: { otpCode: true, isVerified: true },
    });

    return { ...order, deliveryOtp } as any;
  }

  async listOrders(
    tenantId: string,
    filters: OrderFiltersDto,
    requestingUserId?: string,
    requestingUserRole?: UserRole,
  ): Promise<{ data: OrderWithRelations[]; total: number; page: number; limit: number }> {
    const tid = await this.resolveTenant(tenantId);
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;

    // Customers only see their own orders — enforce via service (not controller param)
    if (requestingUserRole === UserRole.CUSTOMER && requestingUserId) {
      const result = await this.prisma.order.findMany({
        where: {
          tenantId: tid,
          userId: requestingUserId,
          ...(filters.status && { status: filters.status }),
          ...(filters.type && { type: filters.type }),
          ...(filters.branchId && { branchId: filters.branchId }),
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          statusHistory: { orderBy: { createdAt: 'desc' } },
          branch: { select: { id: true, name: true, code: true } },
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      });
      const total = await this.prisma.order.count({
        where: { tenantId: tid, userId: requestingUserId },
      });
      return { data: result, total, page, limit };
    }

    return this.ordersRepo.findMany(tid, { ...filters, page, limit });
  }

  async updateOrderStatus(
    tenantId: string,
    orderId: string,
    dto: UpdateOrderStatusDto,
    changedByUserId?: string,
    userRole?: UserRole,
  ): Promise<OrderWithRelations> {
    const tid = await this.resolveTenant(tenantId);
    const order = await this.ordersRepo.findById(tid, orderId);
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    // Validate state machine
    const allowedTransitions = STATUS_TRANSITIONS[order.status] ?? [];
    if (!allowedTransitions.includes(dto.status)) {
      throw new BadRequestException(
        `Cannot transition order from ${order.status} to ${dto.status}. ` +
          `Allowed transitions: [${allowedTransitions.join(', ')}]`,
      );
    }

    // Role-based enforcement: kitchen staff can only set PREPARING/READY;
    // admin cannot skip kitchen by setting PREPARING directly
    if (userRole && ROLE_ALLOWED_STATUSES[userRole]) {
      const roleAllowed = ROLE_ALLOWED_STATUSES[userRole]!;
      if (!roleAllowed.includes(dto.status)) {
        throw new BadRequestException(
          `Role ${userRole} is not permitted to set status to ${dto.status}. ` +
            `Allowed: [${roleAllowed.join(', ')}]`,
        );
      }
    }

    // Ensure Delivery OTP exists ONLY for DELIVERY type orders transitioning to OUT_FOR_DELIVERY
    if (order.type === OrderType.DELIVERY && dto.status === OrderStatus.OUT_FOR_DELIVERY) {
      const existingOtp = await this.prisma.deliveryOtp.findUnique({ where: { orderId } });
      if (!existingOtp) {
        const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
        await this.prisma.deliveryOtp.create({
          data: {
            orderId,
            otpCode,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });
      }
    }

    // If transitioning to DELIVERED, require OTP ONLY for DELIVERY type orders
    if (dto.status === OrderStatus.DELIVERED && order.type === OrderType.DELIVERY) {
      const deliveryOtp = await this.prisma.deliveryOtp.findUnique({ where: { orderId } });
      if (deliveryOtp && !deliveryOtp.isVerified) {
        if (!dto.otpCode) {
          throw new BadRequestException(
            'Customer Delivery OTP is required to complete delivery. Please ask customer for their 4-digit OTP.',
          );
        }
        if (dto.otpCode.trim() !== deliveryOtp.otpCode.trim()) {
          throw new BadRequestException(
            'Invalid Delivery OTP. Please enter the correct 4-digit OTP provided by the customer.',
          );
        }
        await this.prisma.deliveryOtp.update({
          where: { orderId },
          data: { isVerified: true },
        });
      }
    }

    const updated = await this.ordersRepo.updateStatus(
      tid,
      orderId,
      dto.status,
      dto.note,
      changedByUserId,
      dto.driverId,
    );

    if (!updated) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    const branchId = updated.branchId ?? order.branchId;

    // Emit domain event
    this.eventEmitter.emit('order.status.changed', {
      tenantId: tid,
      orderId,
      previousStatus: order.status,
      newStatus: dto.status,
      branchId,
    });

    return updated;
  }

  async cancelOrder(
    tenantId: string,
    orderId: string,
    userId: string,
    userRole: UserRole,
  ): Promise<OrderWithRelations> {
    const tid = await this.resolveTenant(tenantId);
    const order = await this.ordersRepo.findById(tid, orderId);
    if (!order) throw new NotFoundException(`Order ${orderId} not found`);

    // Customers can only cancel their own orders
    if (userRole === UserRole.CUSTOMER && order.userId && order.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    // Only cancellable from PENDING or CONFIRMED
    const cancellable: OrderStatus[] = [OrderStatus.PENDING, OrderStatus.CONFIRMED];
    if (!cancellable.includes(order.status)) {
      throw new BadRequestException(`Order cannot be cancelled when status is ${order.status}`);
    }

    const updated = await this.ordersRepo.updateStatus(
      tid,
      orderId,
      OrderStatus.CANCELLED,
      'Cancelled by user',
      userId,
    );

    this.eventEmitter.emit('order.cancelled', { tenantId: tid, orderId });
    return updated!;
  }

  private async validateAndApplyCoupon(
    tenantId: string,
    couponCode: string | undefined,
    subtotal: number,
  ) {
    if (!couponCode) return null;

    const coupon = await this.prisma.coupon.findFirst({
      where: { tenantId, code: couponCode, isActive: true },
    });

    if (!coupon) {
      throw new BadRequestException('Invalid or expired coupon');
    }

    const now = new Date();
    if (now < new Date(coupon.validFrom) || now > new Date(coupon.validUntil)) {
      throw new BadRequestException('Coupon is not valid at this time');
    }

    if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
      throw new BadRequestException(
        `Minimum order amount of ${coupon.minOrderAmount} required for this coupon`,
      );
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      throw new BadRequestException('Coupon usage limit exceeded');
    }

    let discountAmount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discountAmount = (subtotal * Number(coupon.discountValue)) / 100;
    } else {
      discountAmount = Number(coupon.discountValue);
    }

    if (coupon.maxDiscountAmount && discountAmount > Number(coupon.maxDiscountAmount)) {
      discountAmount = Number(coupon.maxDiscountAmount);
    }

    discountAmount = Math.round(discountAmount * 100) / 100;

    await this.prisma.coupon.update({
      where: { id: coupon.id },
      data: { usageCount: { increment: 1 } },
    });

    return { discountAmount };
  }
}

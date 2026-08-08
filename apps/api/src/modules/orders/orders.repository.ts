import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { Order, OrderStatus, OrderType, Prisma } from '@prisma/client';

export type OrderWithRelations = Prisma.OrderGetPayload<{
  include: {
    items: true;
    statusHistory: { orderBy: { createdAt: 'desc' } };
    branch: { select: { id: true; name: true; code: true } };
    user: { select: { id: true; firstName: true; lastName: true; email: true } };
  };
}>;

export interface CreateOrderData {
  tenantId: string;
  branchId: string;
  userId?: string;
  orderNumber: string;
  type: OrderType;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  notes?: string;
  tableNumber?: string;
  deliveryAddress?: object;
  qrCodeId?: string;
  scheduledAt?: Date;
  couponCode?: string;
  couponDiscountAmount?: number;
  items: Array<{
    menuItemId: string;
    menuItemName: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
    selectedOptions: object;
    notes?: string;
    subtotal: number;
  }>;
}

@Injectable()
export class OrdersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateOrderData): Promise<OrderWithRelations> {
    return this.prisma.order.create({
      data: {
        tenantId: data.tenantId,
        branchId: data.branchId,
        userId: data.userId ?? null,
        orderNumber: data.orderNumber,
        type: data.type,
        status: OrderStatus.PENDING,
        subtotal: data.subtotal,
        taxAmount: data.taxAmount,
        discountAmount: data.couponDiscountAmount || 0,
        totalAmount: data.totalAmount,
        notes: data.notes ?? null,
        tableNumber: data.tableNumber ?? null,
        deliveryAddress: (data.deliveryAddress ?? null) as Prisma.InputJsonValue,
        qrCodeId: data.qrCodeId ?? null,
        scheduledAt: data.scheduledAt ?? null,
        couponCode: data.couponCode ?? null,
        couponDiscountAmount: (data.couponDiscountAmount ?? null) as Prisma.Decimal | null,
        items: {
          create: data.items.map((item) => ({
            menuItemId: item.menuItemId,
            menuItemName: item.menuItemName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            taxRate: item.taxRate,
            selectedOptions: item.selectedOptions as Prisma.InputJsonValue,
            notes: item.notes ?? null,
            subtotal: item.subtotal,
          })),
        },
        statusHistory: {
          create: { status: OrderStatus.PENDING, note: 'Order placed' },
        },
      },
      include: this.defaultIncludes(),
    });
  }

  async findById(tenantId: string, orderId: string): Promise<OrderWithRelations | null> {
    return this.prisma.order.findFirst({
      where: { id: orderId, tenantId },
      include: this.defaultIncludes(),
    });
  }

  async findByOrderNumber(tenantId: string, orderNumber: string): Promise<Order | null> {
    return this.prisma.order.findUnique({
      where: { tenantId_orderNumber: { tenantId, orderNumber } },
    });
  }

  async findMany(
    tenantId: string,
    filters: {
      status?: OrderStatus;
      type?: OrderType;
      branchId?: string;
      page: number;
      limit: number;
    },
  ): Promise<{ data: OrderWithRelations[]; total: number; page: number; limit: number }> {
    const where: Prisma.OrderWhereInput = {
      tenantId,
      ...(filters.status && { status: filters.status }),
      ...(filters.type && { type: filters.type }),
      ...(filters.branchId && { branchId: filters.branchId }),
    };

    const skip = (filters.page - 1) * filters.limit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        skip,
        take: filters.limit,
        orderBy: { createdAt: 'desc' },
        include: this.defaultIncludes(),
      }),
      this.prisma.order.count({ where }),
    ]);

    return { data, total, page: filters.page, limit: filters.limit };
  }

  async updateStatus(
    tenantId: string,
    orderId: string,
    status: OrderStatus,
    note?: string,
    changedBy?: string,
    driverId?: string,
  ): Promise<OrderWithRelations | null> {
    const order = await this.prisma.order.findFirst({ where: { id: orderId, tenantId } });
    if (!order) return null;

    const completedAt =
      status === OrderStatus.DELIVERED ||
      status === OrderStatus.COMPLETED ||
      status === OrderStatus.CANCELLED
        ? new Date()
        : undefined;

    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        ...(completedAt && { completedAt }),
        ...(driverId && { driverId }),
        statusHistory: {
          create: { status, note: note ?? null, changedBy: changedBy ?? null },
        },
      },
      include: this.defaultIncludes(),
    });
  }

  async generateOrderNumber(tenantId: string): Promise<string> {
    const date = new Date();
    const prefix = `ORD-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;

    // Count today's orders for this tenant
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const count = await this.prisma.order.count({
      where: { tenantId, createdAt: { gte: startOfDay } },
    });

    return `${prefix}-${String(count + 1).padStart(4, '0')}`;
  }

  private defaultIncludes() {
    return {
      items: true,
      statusHistory: { orderBy: { createdAt: 'desc' as const } },
      branch: { select: { id: true, name: true, code: true } },
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
    };
  }
}

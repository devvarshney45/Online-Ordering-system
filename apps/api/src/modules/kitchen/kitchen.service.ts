import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { KitchenTicketDto, UpdateTicketStatusDto } from './dto/kitchen.dto';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class KitchenService {
  private readonly logger = new Logger(KitchenService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly ordersService: OrdersService,
  ) {}

  async getActiveTickets(tenantId: string, branchId: string): Promise<KitchenTicketDto[]> {
    const activeStatuses: OrderStatus[] = [
      OrderStatus.CONFIRMED,
      OrderStatus.PREPARING,
      OrderStatus.READY,
    ];

    const orders = await this.prisma.order.findMany({
      where: {
        tenantId,
        branchId,
        status: { in: activeStatuses },
      },
      include: {
        items: {
          select: {
            menuItemId: true,
            menuItemName: true,
            quantity: true,
            selectedOptions: true,
            notes: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const now = Date.now();

    return orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      tenantId: order.tenantId,
      branchId: order.branchId,
      status: order.status,
      type: order.type,
      tableNumber: order.tableNumber,
      items: order.items,
      createdAt: order.createdAt,
      elapsedMinutes: Math.floor((now - new Date(order.createdAt).getTime()) / 60000),
    }));
  }

  async updateTicketStatus(
    tenantId: string,
    orderId: string,
    dto: UpdateTicketStatusDto,
    changedByUserId?: string,
    userRole?: string,
  ) {
    this.logger.log(
      `Updating kitchen ticket ${orderId} status to ${dto.status} by user ${changedByUserId ?? 'system'} (role: ${userRole ?? 'unknown'})`,
    );

    return this.ordersService.updateOrderStatus(
      tenantId,
      orderId,
      dto,
      changedByUserId,
      userRole as any,
    );
  }
}

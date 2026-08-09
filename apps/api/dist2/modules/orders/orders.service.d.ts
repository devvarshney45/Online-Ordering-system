import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../common/prisma.service';
import { OrdersRepository, OrderWithRelations } from './orders.repository';
import { CartRepository } from '../cart/cart.repository';
import { QrCodesService } from '../qr-codes/qr-codes.service';
import { CreateOrderDto, UpdateOrderStatusDto, OrderFiltersDto } from './dto/orders.dto';
import { UserRole } from '@prisma/client';
import { AdminConfigService } from '../admin-config/admin-config.service';
export declare class OrdersService {
  private readonly ordersRepo;
  private readonly cartRepo;
  private readonly prisma;
  private readonly qrCodesService;
  private readonly eventEmitter;
  private readonly adminConfigService;
  private readonly logger;
  constructor(
    ordersRepo: OrdersRepository,
    cartRepo: CartRepository,
    prisma: PrismaService,
    qrCodesService: QrCodesService,
    eventEmitter: EventEmitter2,
    adminConfigService: AdminConfigService,
  );
  createOrder(tenantId: string, dto: CreateOrderDto, userId?: string): Promise<OrderWithRelations>;
  getOrder(
    tenantId: string,
    orderId: string,
    requestingUserId?: string,
    requestingUserRole?: UserRole,
  ): Promise<OrderWithRelations>;
  listOrders(
    tenantId: string,
    filters: OrderFiltersDto,
    requestingUserId?: string,
    requestingUserRole?: UserRole,
  ): Promise<{
    data: OrderWithRelations[];
    total: number;
    page: number;
    limit: number;
  }>;
  updateOrderStatus(
    tenantId: string,
    orderId: string,
    dto: UpdateOrderStatusDto,
    changedByUserId?: string,
  ): Promise<OrderWithRelations>;
  cancelOrder(
    tenantId: string,
    orderId: string,
    userId: string,
    userRole: UserRole,
  ): Promise<OrderWithRelations>;
  private validateAndApplyCoupon;
}

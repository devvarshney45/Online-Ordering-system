import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';
import { OrdersService } from '../orders/orders.service';
import { CartService } from '../cart/cart.service';
import { PaymentsService } from '../payments/payments.service';
import { ProcessCheckoutDto } from './dto/checkout.dto';
import { RecordStatus } from '@prisma/client';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantCache: TenantCacheService,
    private readonly ordersService: OrdersService,
    private readonly cartService: CartService,
    private readonly paymentsService: PaymentsService,
  ) {}

  async processCheckout(tenantId: string, dto: ProcessCheckoutDto, userId?: string) {
    const resolvedTenantId = await this.tenantCache.resolveTenantId(tenantId || 'demo-gourmet');
    if (!resolvedTenantId) {
      throw new NotFoundException(`Tenant ${tenantId} not found`);
    }

    // 1. Verify branch & business hours / ordering pause
    const branch = await this.prisma.branch.findFirst({
      where: {
        id: dto.branchId,
        tenantId: resolvedTenantId,
        status: RecordStatus.ACTIVE,
        deletedAt: null,
      },
    });

    if (!branch) {
      throw new NotFoundException(`Branch ${dto.branchId} not found`);
    }

    if (branch.isOrderingPaused) {
      throw new BadRequestException('Online ordering is currently paused for this branch');
    }

    // Business hours enforcement (enforced in production or non-24h setups)
    if (process.env.NODE_ENV === 'production' && branch.openingTime && branch.closingTime) {
      if (branch.openingTime !== '00:00' || branch.closingTime !== '23:59') {
        const now = new Date();
        const currentHHMM = now.toTimeString().substring(0, 5); // "HH:MM"
        if (currentHHMM < branch.openingTime || currentHHMM > branch.closingTime) {
          throw new BadRequestException(
            `Branch is currently closed. Operating hours: ${branch.openingTime} - ${branch.closingTime}`,
          );
        }
      }
    }

    // 2. Scheduled Order validation
    if (dto.scheduledAt) {
      const scheduledDate = new Date(dto.scheduledAt);
      if (isNaN(scheduledDate.getTime()) || scheduledDate.getTime() <= Date.now()) {
        throw new BadRequestException('Scheduled order time must be a valid date in the future');
      }
    }

    // 3. Resolve items from Cart if not directly provided
    let itemsToOrder = dto.items;
    if ((!itemsToOrder || itemsToOrder.length === 0) && dto.cartSessionId) {
      const cart = await this.cartService.getCart(resolvedTenantId, dto.cartSessionId, dto.branchId);
      if (!cart || cart.items.length === 0) {
        throw new BadRequestException('Cart is empty. Cannot process checkout.');
      }

      itemsToOrder = cart.items.map((ci) => ({
        menuItemId: ci.menuItemId,
        quantity: ci.quantity,
        selectedOptions: ci.selectedOptions,
        notes: ci.notes ?? undefined,
      }));
    }

    if (!itemsToOrder || itemsToOrder.length === 0) {
      throw new BadRequestException('Checkout must contain at least one item');
    }

    // 4. Create Order via OrdersService
    const order = await this.ordersService.createOrder(
      resolvedTenantId,
      {
        branchId: dto.branchId,
        type: dto.type,
        items: itemsToOrder,
        deliveryAddress: dto.deliveryAddress,
        tableNumber: dto.tableNumber,
        qrCodeId: dto.qrCodeId,
        cartSessionId: dto.cartSessionId,
        couponCode: dto.couponCode,
        scheduledAt: dto.scheduledAt,
        notes: dto.notes,
      },
      userId,
    );

    // 5. Initialize Payment Intent
    const payment = await this.paymentsService.createPaymentIntent(resolvedTenantId, {
      orderId: order.id,
    });

    return {
      success: true,
      order,
      payment,
    };
  }
}

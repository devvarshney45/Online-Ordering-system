import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../common/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { AssignDriverDto, VerifyOtpDto } from './dto/delivery.dto';
import { OrderStatus, OrderType, UserRole } from '@prisma/client';

@Injectable()
export class DeliveryService {
  private readonly logger = new Logger(DeliveryService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly ordersService: OrdersService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async assignDriver(tenantId: string, orderId: string, dto: AssignDriverDto) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, tenantId },
    });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.type !== OrderType.DELIVERY) {
      throw new BadRequestException(`Order ${orderId} is not a DELIVERY order`);
    }

    if (order.driverId && order.driverId !== dto.driverId) {
      throw new BadRequestException(`Order ${orderId} is already assigned to another driver`);
    }

    // Verify driver exists
    const driver = await this.prisma.user.findFirst({
      where: { id: dto.driverId, tenantId, role: UserRole.DELIVERY_DRIVER },
    });

    if (!driver) {
      throw new NotFoundException(`Delivery driver ${dto.driverId} not found`);
    }

    // Generate secure 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.prisma.deliveryOtp.upsert({
      where: { orderId },
      create: { orderId, otpCode: otp, expiresAt },
      update: { otpCode: otp, isVerified: false, expiresAt },
    });

    // Update order status to OUT_FOR_DELIVERY and persist assigned driver
    const updatedOrder = await this.ordersService.updateOrderStatus(tenantId, orderId, {
      status: OrderStatus.OUT_FOR_DELIVERY,
      note: `Driver ${driver.firstName} ${driver.lastName} assigned. OTP generated.`,
      driverId: dto.driverId,
    });

    this.eventEmitter.emit('order.delivery.assigned', {
      tenantId,
      orderId,
      driverId: dto.driverId,
      otp,
    });

    this.logger.log(`Assigned driver ${dto.driverId} to order ${orderId}. Delivery OTP: ${otp}`);

    return {
      orderId: updatedOrder.id,
      orderNumber: updatedOrder.orderNumber,
      driverId: dto.driverId,
      driverName: `${driver.firstName} ${driver.lastName}`,
      status: updatedOrder.status,
      deliveryAddress: updatedOrder.deliveryAddress,
      otp, // Exposed for test/admin dispatch view
    };
  }

  async getDriverDeliveries(tenantId: string, driverId: string) {
    this.logger.log(`Fetching active deliveries for driver ${driverId} in tenant ${tenantId}`);
    const activeStatuses: OrderStatus[] = [OrderStatus.READY, OrderStatus.OUT_FOR_DELIVERY];

    const orders = await this.prisma.order.findMany({
      where: {
        tenantId,
        type: OrderType.DELIVERY,
        status: { in: activeStatuses },
        driverId,
      },
      include: {
        branch: { select: { name: true, address: true, phone: true } },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      deliveryAddress: order.deliveryAddress,
      totalAmount: Number(order.totalAmount),
      branchName: order.branch.name,
      branchAddress: order.branch.address,
      itemCount: order.items.length,
      createdAt: order.createdAt,
    }));
  }

  async verifyOtpAndComplete(
    tenantId: string,
    orderId: string,
    driverId: string,
    dto: VerifyOtpDto,
  ) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, tenantId },
    });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.status !== OrderStatus.OUT_FOR_DELIVERY) {
      throw new BadRequestException(
        `Order ${orderId} is not in OUT_FOR_DELIVERY status (current: ${order.status})`,
      );
    }

    if (order.driverId && order.driverId !== driverId) {
      throw new BadRequestException(`Driver ${driverId} is not assigned to order ${orderId}`);
    }

    const deliveryOtp = await this.prisma.deliveryOtp.findUnique({
      where: { orderId },
    });

    if (!deliveryOtp) {
      this.logger.warn(`OTP verification failed for order ${orderId}: no OTP record found`);
      throw new BadRequestException('Invalid delivery OTP verification code');
    }

    if (deliveryOtp.isVerified) {
      this.logger.warn(`OTP reuse attempted for order ${orderId}`);
      throw new BadRequestException('Delivery OTP has already been used');
    }

    if (deliveryOtp.expiresAt.getTime() < Date.now()) {
      this.logger.warn(`Expired OTP attempted for order ${orderId}`);
      throw new BadRequestException('Delivery OTP has expired');
    }

    if (deliveryOtp.otpCode !== dto.otp) {
      this.logger.warn(`OTP verification failed for order ${orderId}. Provided: ${dto.otp}`);
      throw new BadRequestException('Invalid delivery OTP verification code');
    }

    await this.prisma.deliveryOtp.update({
      where: { orderId },
      data: { isVerified: true },
    });

    const deliveredOrder = await this.ordersService.updateOrderStatus(
      tenantId,
      orderId,
      {
        status: OrderStatus.DELIVERED,
        note: `OTP verified successfully by driver ${driverId}`,
      },
      driverId,
    );

    this.eventEmitter.emit('order.delivered', {
      tenantId,
      orderId,
      driverId,
    });

    this.logger.log(`Order ${orderId} delivered successfully via OTP verification`);

    return {
      orderId: deliveredOrder.id,
      orderNumber: deliveredOrder.orderNumber,
      status: deliveredOrder.status,
      message: 'Delivery completed and OTP verified successfully',
    };
  }

  getOtpForOrder(
    tenantId: string,
    orderId: string,
  ): Promise<{ orderId: string; otp?: string; hasOtp: boolean }> {
    return this.prisma.deliveryOtp.findUnique({ where: { orderId } }).then((deliveryOtp) => ({
      orderId,
      otp:
        deliveryOtp && !deliveryOtp.isVerified && deliveryOtp.expiresAt.getTime() > Date.now()
          ? deliveryOtp.otpCode
          : undefined,
      hasOtp:
        !!deliveryOtp && !deliveryOtp.isVerified && deliveryOtp.expiresAt.getTime() > Date.now(),
    }));
  }
}

import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';
import {
  CreatePaymentIntentDto,
  ConfirmPaymentDto,
  PaymentResponseDto,
  StripeWebhookDto,
} from './dto/payments.dto';
import { OrderStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly isMock: boolean;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
    private readonly tenantCache: TenantCacheService,
  ) {
    const stripeKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    this.isMock =
      !stripeKey || stripeKey.startsWith('mock_') || stripeKey === 'sk_test_placeholder';
    if (this.isMock) {
      this.logger.log(
        'PaymentsService running in MOCK mode (Stripe API key not provided or test placeholder)',
      );
    }
  }

  private async resolveTenant(tenantIdentifier: string): Promise<string> {
    const resolved = await this.tenantCache.resolveTenantId(tenantIdentifier || 'demo-gourmet');
    if (!resolved) {
      throw new NotFoundException(`Tenant '${tenantIdentifier}' not found`);
    }
    return resolved;
  }

  async createPaymentIntent(
    tenantId: string,
    dto: CreatePaymentIntentDto,
  ): Promise<PaymentResponseDto> {
    const resolvedTenantId = await this.resolveTenant(tenantId);
    const order = await this.prisma.order.findFirst({
      where: { id: dto.orderId, tenantId: resolvedTenantId },
    });

    if (!order) {
      throw new NotFoundException(`Order ${dto.orderId} not found`);
    }

    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException(`Order ${dto.orderId} is already paid`);
    }

    const amountInCents = Math.round(Number(order.totalAmount) * 100);
    const currency = (dto.currency ?? 'USD').toLowerCase();

    let paymentIntentId: string;
    let clientSecret: string;
    let status: string;

    if (this.isMock) {
      // Mock Stripe Provider implementation
      const timestamp = Date.now();
      paymentIntentId = `pi_mock_${timestamp}_${order.id.slice(0, 8)}`;
      clientSecret = `${paymentIntentId}_secret_${timestamp}`;
      status = 'requires_payment_method';
    } else {
      // Real Stripe Provider could be called here if SDK is available
      paymentIntentId = `pi_real_${Date.now()}`;
      clientSecret = `${paymentIntentId}_secret`;
      status = 'requires_payment_method';
    }

    // Save Stripe PaymentIntent ID to Order record
    await this.prisma.order.update({
      where: { id: order.id },
      data: { stripePaymentIntentId: paymentIntentId },
    });

    return {
      paymentIntentId,
      clientSecret,
      amount: amountInCents,
      currency: currency.toUpperCase(),
      status,
      orderId: order.id,
    };
  }

  async confirmPayment(
    tenantId: string,
    dto: ConfirmPaymentDto,
  ): Promise<{ orderId: string; status: OrderStatus; paymentStatus: PaymentStatus }> {
    const resolvedTenantId = await this.resolveTenant(tenantId);
    const order = await this.prisma.order.findFirst({
      where: { id: dto.orderId, tenantId: resolvedTenantId },
    });

    if (!order) {
      throw new NotFoundException(`Order ${dto.orderId} not found`);
    }

    if (order.stripePaymentIntentId && order.stripePaymentIntentId !== dto.paymentIntentId) {
      throw new BadRequestException(`PaymentIntent ID mismatch for order ${dto.orderId}`);
    }

    const newOrderStatus =
      order.status === OrderStatus.PENDING ? OrderStatus.CONFIRMED : order.status;

    // Atomically update order status and record payment history
    const updatedOrder = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: PaymentStatus.PAID,
          status: newOrderStatus,
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: newOrderStatus,
          note: `Payment confirmed via Stripe Intent ${dto.paymentIntentId}`,
        },
      });

      return updated;
    });

    // Emit domain events
    this.eventEmitter.emit('order.payment.succeeded', {
      tenantId: resolvedTenantId,
      orderId: order.id,
      paymentIntentId: dto.paymentIntentId,
      totalAmount: Number(order.totalAmount),
    });

    if (order.status !== newOrderStatus) {
      this.eventEmitter.emit('order.status.changed', {
        tenantId: resolvedTenantId,
        orderId: order.id,
        previousStatus: order.status,
        newStatus: newOrderStatus,
      });
    }

    return {
      orderId: updatedOrder.id,
      status: updatedOrder.status,
      paymentStatus: updatedOrder.paymentStatus,
    };
  }

  async handleWebhook(event: StripeWebhookDto): Promise<{ received: boolean; processed: boolean }> {
    this.logger.log(`Received Stripe Webhook event: ${event.type}`);

    const payload = event.data?.object;
    if (!payload) {
      return { received: true, processed: false };
    }

    const paymentIntentId = payload.id;
    const orderId = payload.metadata?.orderId;

    let order = null;

    if (orderId) {
      order = await this.prisma.order.findFirst({ where: { id: orderId } });
    } else if (paymentIntentId) {
      order = await this.prisma.order.findFirst({
        where: { stripePaymentIntentId: paymentIntentId },
      });
    }

    if (!order) {
      this.logger.warn(`Webhook: Order not found for PaymentIntent ${paymentIntentId}`);
      return { received: true, processed: false };
    }

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const newOrderStatus =
          order.status === OrderStatus.PENDING ? OrderStatus.CONFIRMED : order.status;

        await this.prisma.$transaction(async (tx) => {
          await tx.order.update({
            where: { id: order.id },
            data: {
              paymentStatus: PaymentStatus.PAID,
              status: newOrderStatus,
            },
          });

          await tx.orderStatusHistory.create({
            data: {
              orderId: order.id,
              status: newOrderStatus,
              note: `Payment succeeded via Stripe Webhook (${paymentIntentId})`,
            },
          });
        });

        this.eventEmitter.emit('order.payment.succeeded', {
          tenantId: order.tenantId,
          orderId: order.id,
          paymentIntentId,
          totalAmount: Number(order.totalAmount),
        });

        this.logger.log(`Order ${order.id} marked as PAID via webhook`);
        return { received: true, processed: true };
      }

      case 'payment_intent.payment_failed': {
        await this.prisma.order.update({
          where: { id: order.id },
          data: { paymentStatus: PaymentStatus.FAILED },
        });

        this.eventEmitter.emit('order.payment.failed', {
          tenantId: order.tenantId,
          orderId: order.id,
          paymentIntentId,
        });

        this.logger.warn(`Order ${order.id} payment FAILED via webhook`);
        return { received: true, processed: true };
      }

      default:
        this.logger.log(`Unhandled event type: ${event.type}`);
        return { received: true, processed: false };
    }
  }

  async getOrderPaymentStatus(
    tenantId: string,
    orderId: string,
  ): Promise<{
    orderId: string;
    paymentStatus: PaymentStatus;
    stripePaymentIntentId: string | null;
  }> {
    const resolvedTenantId = await this.resolveTenant(tenantId);
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, tenantId: resolvedTenantId },
      select: { id: true, paymentStatus: true, stripePaymentIntentId: true },
    });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    return {
      orderId: order.id,
      paymentStatus: order.paymentStatus,
      stripePaymentIntentId: order.stripePaymentIntentId,
    };
  }
}

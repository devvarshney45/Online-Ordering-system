import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PaymentsService } from './payments.service';
import { PrismaService } from '../../common/prisma.service';
import { OrderStatus, PaymentStatus } from '@prisma/client';

describe('PaymentsService', () => {
  let service: PaymentsService;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let prismaMock: any;
  let eventEmitter: jest.Mocked<EventEmitter2>;

  const tenantId = 'tenant-uuid-1';
  const orderId = 'order-uuid-1';
  const paymentIntentId = 'pi_mock_123456';

  const mockOrder = {
    id: orderId,
    tenantId,
    branchId: 'branch-1',
    userId: 'user-1',
    orderNumber: 'ORD-001',
    status: OrderStatus.PENDING,
    paymentStatus: PaymentStatus.UNPAID,
    type: 'TAKEAWAY' as never,
    subtotal: '20.00' as unknown as never,
    taxAmount: '2.00' as unknown as never,
    discountAmount: '0.00' as unknown as never,
    deliveryFee: '0.00' as unknown as never,
    totalAmount: '22.00' as unknown as never,
    notes: null,
    tableNumber: null,
    deliveryAddress: null,
    stripePaymentIntentId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null,
  };

  beforeEach(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    prismaMock = {
      order: {
        findFirst: jest.fn(),
        update: jest.fn(),
      },
      orderStatusHistory: {
        create: jest.fn(),
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      $transaction: jest.fn((callback: any) => callback(prismaMock)),
    };

    const mockConfig = {
      get: jest.fn().mockReturnValue(undefined), // Defaults to mock mode
    };

    const mockEventEmitter = {
      emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: ConfigService, useValue: mockConfig },
        { provide: EventEmitter2, useValue: mockEventEmitter },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
    eventEmitter = module.get(EventEmitter2);
  });

  describe('createPaymentIntent', () => {
    it('should create payment intent for UNPAID order', async () => {
      prismaMock.order.findFirst.mockResolvedValue(mockOrder);
      prismaMock.order.update.mockResolvedValue({
        ...mockOrder,
        stripePaymentIntentId: paymentIntentId,
      });

      const result = await service.createPaymentIntent(tenantId, { orderId });

      expect(result.orderId).toBe(orderId);
      expect(result.amount).toBe(2200); // 22.00 * 100
      expect(result.currency).toBe('USD');
      expect(result.paymentIntentId).toMatch(/^pi_mock_/);
      expect(prismaMock.order.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: orderId } }),
      );
    });

    it('should throw NotFoundException if order does not exist', async () => {
      prismaMock.order.findFirst.mockResolvedValue(null);

      await expect(service.createPaymentIntent(tenantId, { orderId })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if order is already PAID', async () => {
      prismaMock.order.findFirst.mockResolvedValue({
        ...mockOrder,
        paymentStatus: PaymentStatus.PAID,
      });

      await expect(service.createPaymentIntent(tenantId, { orderId })).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('confirmPayment', () => {
    it('should confirm payment and transition PENDING -> CONFIRMED', async () => {
      prismaMock.order.findFirst.mockResolvedValue({
        ...mockOrder,
        stripePaymentIntentId: paymentIntentId,
      });

      prismaMock.order.update.mockResolvedValue({
        ...mockOrder,
        paymentStatus: PaymentStatus.PAID,
        status: OrderStatus.CONFIRMED,
      });

      const result = await service.confirmPayment(tenantId, {
        orderId,
        paymentIntentId,
      });

      expect(result.paymentStatus).toBe(PaymentStatus.PAID);
      expect(result.status).toBe(OrderStatus.CONFIRMED);
      expect(eventEmitter.emit).toHaveBeenCalledWith('order.payment.succeeded', expect.any(Object));
      expect(eventEmitter.emit).toHaveBeenCalledWith('order.status.changed', expect.any(Object));
    });

    it('should throw BadRequestException if paymentIntentId mismatches', async () => {
      prismaMock.order.findFirst.mockResolvedValue({
        ...mockOrder,
        stripePaymentIntentId: 'pi_other_intent',
      });

      await expect(
        service.confirmPayment(tenantId, { orderId, paymentIntentId }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('handleWebhook', () => {
    it('should handle payment_intent.succeeded event', async () => {
      prismaMock.order.findFirst.mockResolvedValue(mockOrder);

      const webhookEvent = {
        type: 'payment_intent.succeeded',
        data: {
          object: {
            id: paymentIntentId,
            amount: 2200,
            currency: 'usd',
            status: 'succeeded',
            metadata: { orderId },
          },
        },
      };

      const result = await service.handleWebhook(webhookEvent);

      expect(result.processed).toBe(true);
      expect(eventEmitter.emit).toHaveBeenCalledWith('order.payment.succeeded', expect.any(Object));
    });

    it('should handle payment_intent.payment_failed event', async () => {
      prismaMock.order.findFirst.mockResolvedValue(mockOrder);

      const webhookEvent = {
        type: 'payment_intent.payment_failed',
        data: {
          object: {
            id: paymentIntentId,
            amount: 2200,
            currency: 'usd',
            status: 'failed',
            metadata: { orderId },
          },
        },
      };

      const result = await service.handleWebhook(webhookEvent);

      expect(result.processed).toBe(true);
      expect(eventEmitter.emit).toHaveBeenCalledWith('order.payment.failed', expect.any(Object));
    });
  });
});

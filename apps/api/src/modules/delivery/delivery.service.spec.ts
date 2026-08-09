import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DeliveryService } from './delivery.service';
import { OrdersService } from '../orders/orders.service';
import { PrismaService } from '../../common/prisma.service';
import { OrderStatus, OrderType, UserRole } from '@prisma/client';

describe('DeliveryService', () => {
  let service: DeliveryService;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let prismaMock: any;
  let ordersServiceMock: jest.Mocked<OrdersService>;
  let eventEmitterMock: jest.Mocked<EventEmitter2>;

  const tenantId = 'tenant-uuid-1';
  const orderId = 'order-uuid-1';
  const driverId = 'driver-uuid-1';

  const mockDeliveryOrder = {
    id: orderId,
    orderNumber: 'ORD-20260806-0001',
    tenantId,
    branchId: 'branch-1',
    status: OrderStatus.READY,
    type: OrderType.DELIVERY,
    deliveryAddress: { street: '123 Main St' },
    totalAmount: '25.50',
  };

  const mockDriver = {
    id: driverId,
    tenantId,
    role: UserRole.DELIVERY_DRIVER,
    firstName: 'Speedy',
    lastName: 'Gonzales',
  };

  beforeEach(async () => {
    prismaMock = {
      order: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
      },
      user: {
        findFirst: jest.fn(),
      },
      deliveryOtp: {
        upsert: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };

    const mockOrdersService = {
      updateOrderStatus: jest.fn(),
    };

    const mockEventEmitter = {
      emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeliveryService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: OrdersService, useValue: mockOrdersService },
        { provide: EventEmitter2, useValue: mockEventEmitter },
      ],
    }).compile();

    service = module.get<DeliveryService>(DeliveryService);
    ordersServiceMock = module.get(OrdersService);
    eventEmitterMock = module.get(EventEmitter2);
  });

  describe('assignDriver', () => {
    it('should assign driver, generate 6-digit OTP, and update status to OUT_FOR_DELIVERY', async () => {
      prismaMock.order.findFirst.mockResolvedValue(mockDeliveryOrder);
      prismaMock.user.findFirst.mockResolvedValue(mockDriver);
      ordersServiceMock.updateOrderStatus.mockResolvedValue({
        ...mockDeliveryOrder,
        status: OrderStatus.OUT_FOR_DELIVERY,
      } as never);

      const result = await service.assignDriver(tenantId, orderId, { driverId });

      expect(result.driverId).toBe(driverId);
      expect(result.otp).toHaveLength(6);
      expect(prismaMock.deliveryOtp.upsert).toHaveBeenCalledWith({
        where: { orderId },
        create: expect.objectContaining({ orderId, otpCode: expect.any(String) }),
        update: expect.objectContaining({ otpCode: expect.any(String), isVerified: false }),
      });
      expect(ordersServiceMock.updateOrderStatus).toHaveBeenCalledWith(
        tenantId,
        orderId,
        expect.objectContaining({ status: OrderStatus.OUT_FOR_DELIVERY, driverId }),
      );
      expect(eventEmitterMock.emit).toHaveBeenCalledWith(
        'order.delivery.assigned',
        expect.any(Object),
      );
    });

    it('should throw NotFoundException if order does not exist', async () => {
      prismaMock.order.findFirst.mockResolvedValue(null);

      await expect(service.assignDriver(tenantId, orderId, { driverId })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if order is not DELIVERY', async () => {
      prismaMock.order.findFirst.mockResolvedValue({
        ...mockDeliveryOrder,
        type: OrderType.TAKEAWAY,
      });

      await expect(service.assignDriver(tenantId, orderId, { driverId })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw NotFoundException if driver is not found or has invalid role', async () => {
      prismaMock.order.findFirst.mockResolvedValue(mockDeliveryOrder);
      prismaMock.user.findFirst.mockResolvedValue(null);

      await expect(service.assignDriver(tenantId, orderId, { driverId })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('verifyOtpAndComplete', () => {
    it('should successfully verify valid OTP and update status to DELIVERED', async () => {
      // First assign driver to generate OTP
      prismaMock.order.findFirst.mockResolvedValue(mockDeliveryOrder);
      prismaMock.user.findFirst.mockResolvedValue(mockDriver);
      ordersServiceMock.updateOrderStatus.mockResolvedValue({
        ...mockDeliveryOrder,
        status: OrderStatus.OUT_FOR_DELIVERY,
      } as never);

      const assigned = await service.assignDriver(tenantId, orderId, { driverId });
      const validOtp = assigned.otp;
      prismaMock.deliveryOtp.findUnique.mockResolvedValue({
        orderId,
        otpCode: validOtp,
        isVerified: false,
        expiresAt: new Date(Date.now() + 60000),
      });

      // Mock order in OUT_FOR_DELIVERY state for verification
      prismaMock.order.findFirst.mockResolvedValue({
        ...mockDeliveryOrder,
        status: OrderStatus.OUT_FOR_DELIVERY,
      });
      ordersServiceMock.updateOrderStatus.mockResolvedValue({
        ...mockDeliveryOrder,
        status: OrderStatus.DELIVERED,
      } as never);

      const result = await service.verifyOtpAndComplete(tenantId, orderId, driverId, {
        otp: validOtp,
      });

      expect(result.status).toBe(OrderStatus.DELIVERED);
      expect(eventEmitterMock.emit).toHaveBeenCalledWith('order.delivered', expect.any(Object));
    });

    it('should throw BadRequestException on invalid OTP mismatch', async () => {
      prismaMock.order.findFirst.mockResolvedValue({
        ...mockDeliveryOrder,
        status: OrderStatus.OUT_FOR_DELIVERY,
      });
      prismaMock.deliveryOtp.findUnique.mockResolvedValue({
        orderId,
        otpCode: '123456',
        isVerified: false,
        expiresAt: new Date(Date.now() + 60000),
      });

      await expect(
        service.verifyOtpAndComplete(tenantId, orderId, driverId, { otp: '000000' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException on reused OTP after successful verification', async () => {
      prismaMock.order.findFirst.mockResolvedValue({
        ...mockDeliveryOrder,
        status: OrderStatus.OUT_FOR_DELIVERY,
      });
      prismaMock.deliveryOtp.findUnique.mockResolvedValue({
        orderId,
        otpCode: '999999',
        isVerified: true,
        expiresAt: new Date(Date.now() + 60000),
      });

      await expect(
        service.verifyOtpAndComplete(tenantId, orderId, driverId, { otp: '999999' }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});

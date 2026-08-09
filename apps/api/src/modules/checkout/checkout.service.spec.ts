import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { PrismaService } from '../../common/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { CartService } from '../cart/cart.service';
import { PaymentsService } from '../payments/payments.service';

describe('CheckoutService', () => {
  let service: CheckoutService;
  let prisma: any;
  let ordersService: any;
  let cartService: any;
  let paymentsService: any;

  const tenantId = 'tenant-uuid';
  const branchId = 'branch-uuid';
  const userId = 'user-uuid';
  const orderId = 'order-uuid';
  const menuItemId = 'item-uuid';

  const mockBranch = {
    id: branchId,
    tenantId,
    status: 'ACTIVE',
    deletedAt: null,
    isOrderingPaused: false,
    openingTime: null,
    closingTime: null,
  } as any;

  const mockOrder = {
    id: orderId,
    orderNumber: 'ORD-001',
    totalAmount: '25.00',
  } as any;

  beforeEach(async () => {
    const mockPrisma = {
      branch: {
        findFirst: jest.fn(),
      },
    } as unknown as jest.Mocked<PrismaService>;

    const mockOrdersService = {
      createOrder: jest.fn(),
    } as unknown as jest.Mocked<OrdersService>;

    const mockCartService = {
      getCart: jest.fn(),
    } as unknown as jest.Mocked<CartService>;

    const mockPaymentsService = {
      createPaymentIntent: jest.fn(),
    } as unknown as jest.Mocked<PaymentsService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CheckoutService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: OrdersService, useValue: mockOrdersService },
        { provide: CartService, useValue: mockCartService },
        { provide: PaymentsService, useValue: mockPaymentsService },
      ],
    }).compile();

    service = module.get<CheckoutService>(CheckoutService);
    prisma = module.get(PrismaService) as jest.Mocked<PrismaService>;
    ordersService = module.get(OrdersService) as jest.Mocked<OrdersService>;
    cartService = module.get(CartService) as jest.Mocked<CartService>;
    paymentsService = module.get(PaymentsService) as jest.Mocked<PaymentsService>;
  });

  it('should process checkout with direct items and return order and payment details', async () => {
    prisma.branch.findFirst.mockResolvedValue(mockBranch);
    ordersService.createOrder.mockResolvedValue(mockOrder);
    paymentsService.createPaymentIntent.mockResolvedValue({
      orderId,
      paymentIntentId: 'pi_mock_123',
      clientSecret: 'pi_mock_123_secret',
      amount: 2500,
      currency: 'USD',
      status: 'requires_payment_method',
    } as any);

    const result = await service.processCheckout(tenantId, {
      branchId,
      type: 'TAKEAWAY',
      items: [{ menuItemId, quantity: 2 }],
    } as any, userId);

    expect(result.success).toBe(true);
    expect(result.order).toBe(mockOrder);
    expect(result.payment?.paymentIntentId).toBe('pi_mock_123');
    expect(ordersService.createOrder).toHaveBeenCalledWith(
      tenantId,
      expect.objectContaining({
        branchId,
        items: [{ menuItemId, quantity: 2 }],
      }),
      userId,
    );
  });

  it('should preserve scheduledAt data in checkout request', async () => {
    prisma.branch.findFirst.mockResolvedValue(mockBranch);
    ordersService.createOrder.mockResolvedValue(mockOrder);
    paymentsService.createPaymentIntent.mockResolvedValue({
      orderId,
      paymentIntentId: 'pi_mock_124',
      clientSecret: 'pi_mock_124_secret',
      amount: 2500,
      currency: 'USD',
      status: 'requires_payment_method',
    } as any);

    const scheduledAt = new Date(Date.now() + 3600000).toISOString();
    await service.processCheckout(
      tenantId,
      {
        branchId,
        type: 'TAKEAWAY',
        items: [{ menuItemId, quantity: 1 }],
        scheduledAt,
      } as any,
      userId,
    );

    expect(ordersService.createOrder).toHaveBeenCalledWith(
      tenantId,
      expect.objectContaining({
        scheduledAt,
      }),
      userId,
    );
  });

  it('should throw if payment intent creation fails during checkout', async () => {
    prisma.branch.findFirst.mockResolvedValue(mockBranch);
    ordersService.createOrder.mockResolvedValue(mockOrder);
    paymentsService.createPaymentIntent.mockRejectedValue(new BadRequestException('Payment failed'));

    await expect(
      service.processCheckout(tenantId, {
        branchId,
        type: 'TAKEAWAY',
        items: [{ menuItemId, quantity: 1 }],
      } as any, userId),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw NotFoundException when branch does not exist', async () => {
    prisma.branch.findFirst.mockResolvedValue(null);

    await expect(
      service.processCheckout(tenantId, {
        branchId,
        type: 'TAKEAWAY',
        items: [{ menuItemId, quantity: 1 }],
      } as any, userId),
    ).rejects.toThrow(NotFoundException);
  });
});

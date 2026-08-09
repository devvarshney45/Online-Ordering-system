import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { LoyaltyService } from './loyalty.service';
import { PrismaService } from '../../common/prisma.service';

describe('LoyaltyService', () => {
  let service: LoyaltyService;
  let prisma: any;

  beforeEach(async () => {
    const mockPrisma = {
      customerProfile: {
        findFirst: jest.fn(),
        update: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoyaltyService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<LoyaltyService>(LoyaltyService);
    prisma = module.get(PrismaService);
  });

  it('should earn points when profile exists and points are positive', async () => {
    prisma.customerProfile.findFirst.mockResolvedValue({ id: 'profile-1', loyaltyPoints: 10 });
    prisma.customerProfile.update.mockResolvedValue({ id: 'profile-1', loyaltyPoints: 15 });

    const result = await service.earnPoints('tenant-1', 'user-1', 5);

    expect(prisma.customerProfile.update).toHaveBeenCalledWith({
      where: { id: 'profile-1' },
      data: { loyaltyPoints: { increment: 5 } },
    });
    expect(result.loyaltyPoints).toBe(15);
  });

  it('should redeem points when balance is sufficient', async () => {
    prisma.$transaction.mockImplementation(async (fn: any) => fn(prisma));
    prisma.customerProfile.findFirst.mockResolvedValue({ id: 'profile-1', loyaltyPoints: 20 });
    prisma.customerProfile.update.mockResolvedValue({ id: 'profile-1', loyaltyPoints: 10 });

    const result = await service.redeemPoints('tenant-1', 'user-1', 10);

    expect(prisma.customerProfile.update).toHaveBeenCalledWith({
      where: { id: 'profile-1' },
      data: { loyaltyPoints: { decrement: 10 } },
    });
    expect(result.loyaltyPoints).toBe(10);
  });

  it('should throw BadRequestException when redeeming more points than available', async () => {
    prisma.$transaction.mockImplementation(async (fn: any) => fn(prisma));
    prisma.customerProfile.findFirst.mockResolvedValue({ id: 'profile-1', loyaltyPoints: 5 });

    await expect(service.redeemPoints('tenant-1', 'user-1', 10)).rejects.toThrow(BadRequestException);
  });
});

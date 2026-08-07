import { Test, TestingModule } from '@nestjs/testing';
import { ReportingService } from './reporting.service';
import { PrismaService } from '../../common/prisma.service';

describe('ReportingService (security)', () => {
  let service: ReportingService;
  let prisma: jest.Mocked<PrismaService>;

  beforeEach(async () => {
    prisma = {
      order: {
        count: jest.fn(),
        aggregate: jest.fn(),
        groupBy: jest.fn(),
      },
    } as unknown as jest.Mocked<PrismaService>;

    const moduleRef = await Test.createTestingModule({
      providers: [
        ReportingService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = moduleRef.get(ReportingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSalesReport', () => {
    it('should scope report by provided tenantId', async () => {
      (prisma.order.count as jest.Mock).mockResolvedValue(5);
      (prisma.order.aggregate as jest.Mock).mockResolvedValue({ _sum: { totalAmount: 500 } });
      (prisma.order.groupBy as jest.Mock).mockResolvedValue([]);

      const result = await service.getSalesReport('tenant-a');

      expect(prisma.order.count).toHaveBeenCalledWith({ where: { tenantId: 'tenant-a' } });
      expect(prisma.order.aggregate).toHaveBeenCalledWith({
        where: { tenantId: 'tenant-a' },
        _sum: { totalAmount: true },
      });
      expect(result.tenantId).toBe('tenant-a');
    });

    it('should not leak data when called with a different tenantId', async () => {
      (prisma.order.count as jest.Mock).mockResolvedValue(0);
      (prisma.order.aggregate as jest.Mock).mockResolvedValue({ _sum: { totalAmount: 0 } });
      (prisma.order.groupBy as jest.Mock).mockResolvedValue([]);

      const resultA = await service.getSalesReport('tenant-a');
      const resultB = await service.getSalesReport('tenant-b');

      expect(prisma.order.count).toHaveBeenNthCalledWith(1, { where: { tenantId: 'tenant-a' } });
      expect(prisma.order.count).toHaveBeenNthCalledWith(2, { where: { tenantId: 'tenant-b' } });
      expect(resultA.tenantId).toBe('tenant-a');
      expect(resultB.tenantId).toBe('tenant-b');
    });
  });
});

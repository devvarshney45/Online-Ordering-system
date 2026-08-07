import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { QrCodesService } from './qr-codes.service';
import { PrismaService } from '../../common/prisma.service';
import { RecordStatus } from '@prisma/client';

describe('QrCodesService', () => {
  let service: QrCodesService;
  let prisma: { qrCode: { findFirst: jest.Mock; create: jest.Mock } };

  beforeEach(async () => {
    prisma = {
      qrCode: {
        findFirst: jest.fn(),
        create: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [QrCodesService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<QrCodesService>(QrCodesService);
  });

  it('rejects invalid qr codes', async () => {
    prisma.qrCode.findFirst.mockResolvedValue(null);
    await expect(service.validateForOrder('tenant-1', 'qr-1', 'branch-1')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects a qr code bound to a different branch', async () => {
    prisma.qrCode.findFirst.mockResolvedValue({
      id: 'qr-1',
      branchId: 'other-branch',
      isActive: true,
      status: RecordStatus.ACTIVE,
      deletedAt: null,
    });

    await expect(service.validateForOrder('tenant-1', 'qr-1', 'branch-1')).rejects.toThrow(
      BadRequestException,
    );
  });
});

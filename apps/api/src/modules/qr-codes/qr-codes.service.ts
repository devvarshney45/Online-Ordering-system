import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { RecordStatus } from '@prisma/client';

@Injectable()
export class QrCodesService {
  private readonly logger = new Logger(QrCodesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async validateForOrder(tenantId: string, qrCodeId: string, branchId?: string) {
    const qrCode = await this.prisma.qrCode.findFirst({
      where: {
        tenantId,
        id: qrCodeId,
        status: RecordStatus.ACTIVE,
        isActive: true,
        deletedAt: null,
      },
      include: {
        branch: { select: { id: true, name: true, code: true } },
      },
    });

    if (!qrCode) {
      throw new NotFoundException('QR code is invalid or disabled');
    }

    if (branchId && qrCode.branchId && qrCode.branchId !== branchId) {
      throw new BadRequestException('QR code does not belong to the selected branch');
    }

    return qrCode;
  }

  async createForBranch(
    tenantId: string,
    branchId: string,
    context: { label?: string; tableNumber?: string } = {},
  ) {
    const code = `qr-${branchId.slice(0, 8)}-${Date.now().toString(36)}`;
    const qrCode = await this.prisma.qrCode.create({
      data: {
        tenantId,
        branchId,
        code,
        label: context.label ?? 'Table QR',
        tableNumber: context.tableNumber ?? null,
        isActive: true,
        status: RecordStatus.ACTIVE,
      },
    });

    return { ...qrCode, code };
  }

  async findAllForTenant(tenantId: string) {
    return this.prisma.qrCode.findMany({
      where: {
        tenantId,
        deletedAt: null,
      },
      include: {
        branch: { select: { id: true, name: true, code: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

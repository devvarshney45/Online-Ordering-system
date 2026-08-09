import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class ShiftsService {
  constructor(private readonly prisma: PrismaService) {}

  async clockIn(tenantId: string, branchId: string, userId: string, userName: string) {
    return this.prisma.employeeShift.create({
      data: {
        tenantId,
        branchId,
        userId,
        userName,
        clockIn: new Date(),
        status: 'ACTIVE',
      },
    });
  }

  async clockOut(tenantId: string, shiftId: string, notes?: string) {
    const shift = await this.prisma.employeeShift.findUnique({ where: { id: shiftId } });
    if (!shift || shift.tenantId !== tenantId) {
      throw new NotFoundException(`Shift ${shiftId} not found`);
    }
    return this.prisma.employeeShift.update({
      where: { id: shiftId },
      data: {
        clockOut: new Date(),
        status: 'COMPLETED',
        notes,
      },
    });
  }

  async getActiveShifts(tenantId: string, branchId: string) {
    return this.prisma.employeeShift.findMany({
      where: { tenantId, branchId, status: 'ACTIVE' },
      orderBy: { clockIn: 'desc' },
    });
  }

  // Cash Reconciliation
  async openCashDrawer(
    tenantId: string,
    branchId: string,
    cashierId: string,
    cashierName: string,
    floatAmount: number,
  ) {
    return this.prisma.cashReconciliation.create({
      data: {
        tenantId,
        branchId,
        cashierId,
        cashierName,
        openingFloat: floatAmount,
        openedAt: new Date(),
        status: 'OPEN',
      },
    });
  }

  async closeCashDrawer(
    tenantId: string,
    reconciliationId: string,
    actualCash: number,
    expectedCash: number,
    notes?: string,
  ) {
    const rec = await this.prisma.cashReconciliation.findUnique({
      where: { id: reconciliationId },
    });
    if (!rec || rec.tenantId !== tenantId) {
      throw new NotFoundException(`Reconciliation ${reconciliationId} not found`);
    }
    const difference = actualCash - expectedCash;
    return this.prisma.cashReconciliation.update({
      where: { id: reconciliationId },
      data: {
        actualCash,
        expectedCash,
        difference,
        closedAt: new Date(),
        status: 'CLOSED',
        notes,
      },
    });
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class TablesService {
  constructor(private readonly prisma: PrismaService) {}

  async getBranchTables(tenantId: string, branchId: string) {
    return this.prisma.restaurantTable.findMany({
      where: { tenantId, branchId },
      orderBy: { tableNumber: 'asc' },
    });
  }

  async createTable(
    tenantId: string,
    branchId: string,
    data: { tableNumber: string; capacity?: number },
  ) {
    return this.prisma.restaurantTable.create({
      data: {
        tenantId,
        branchId,
        tableNumber: data.tableNumber,
        capacity: data.capacity || 4,
        status: 'VACANT',
      },
    });
  }

  async updateTableStatus(
    tenantId: string,
    tableId: string,
    status: 'VACANT' | 'OCCUPIED' | 'RESERVED',
  ) {
    const table = await this.prisma.restaurantTable.findUnique({ where: { id: tableId } });
    if (!table || table.tenantId !== tenantId) {
      throw new NotFoundException(`Table ${tableId} not found`);
    }
    return this.prisma.restaurantTable.update({
      where: { id: tableId },
      data: { status },
    });
  }

  // Reservations
  async getReservations(tenantId: string, branchId: string) {
    return this.prisma.reservation.findMany({
      where: { tenantId, branchId },
      orderBy: { reservationTime: 'asc' },
    });
  }

  async createReservation(
    tenantId: string,
    branchId: string,
    data: {
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      guestCount: number;
      reservationTime: string;
      notes?: string;
    },
  ) {
    return this.prisma.reservation.create({
      data: {
        tenantId,
        branchId,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        guestCount: data.guestCount,
        reservationTime: new Date(data.reservationTime),
        notes: data.notes,
        status: 'CONFIRMED',
      },
    });
  }
}

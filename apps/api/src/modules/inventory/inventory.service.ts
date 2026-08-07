import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async getInventory(tenantId: string, branchId: string) {
    return this.prisma.inventoryItem.findMany({
      where: { tenantId, branchId },
      orderBy: { name: 'asc' },
    });
  }

  async createInventoryItem(
    tenantId: string,
    branchId: string,
    data: { name: string; unit: string; quantity: number; minReorderLevel?: number; unitCost?: number },
  ) {
    return this.prisma.inventoryItem.create({
      data: {
        tenantId,
        branchId,
        name: data.name,
        unit: data.unit || 'kg',
        quantity: data.quantity || 0,
        minReorderLevel: data.minReorderLevel || 5,
        unitCost: data.unitCost || 0,
      },
    });
  }

  async updateStock(tenantId: string, itemId: string, quantity: number) {
    const item = await this.prisma.inventoryItem.findUnique({ where: { id: itemId } });
    if (!item || item.tenantId !== tenantId) {
      throw new NotFoundException(`Inventory item ${itemId} not found`);
    }
    return this.prisma.inventoryItem.update({
      where: { id: itemId },
      data: { quantity },
    });
  }

  // Suppliers & Purchase Orders
  async getSuppliers(tenantId: string) {
    return this.prisma.supplier.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
  }

  async createSupplier(tenantId: string, data: { name: string; contactPerson?: string; email?: string; phone?: string; address?: string }) {
    return this.prisma.supplier.create({
      data: {
        tenantId,
        name: data.name,
        contactPerson: data.contactPerson,
        email: data.email,
        phone: data.phone,
        address: data.address,
      },
    });
  }

  async getPurchaseOrders(tenantId: string, branchId: string) {
    return this.prisma.purchaseOrder.findMany({
      where: { tenantId, branchId },
      include: { supplier: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createPurchaseOrder(
    tenantId: string,
    branchId: string,
    data: { supplierId: string; totalCost: number; items?: any[] },
  ) {
    const orderNumber = `PO-${Math.floor(100000 + Math.random() * 900000)}`;
    return this.prisma.purchaseOrder.create({
      data: {
        tenantId,
        branchId,
        supplierId: data.supplierId,
        orderNumber,
        totalCost: data.totalCost,
        items: data.items || [],
        status: 'PENDING',
      },
    });
  }
}

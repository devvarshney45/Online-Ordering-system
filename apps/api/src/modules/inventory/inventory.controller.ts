import { Controller, Get, Post, Patch, Param, Body, Headers, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Inventory Management')
@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('branch/:branchId')
  @Public()
  @ApiOperation({ summary: 'Get stock inventory' })
  async getInventory(
    @Headers('x-tenant-id') tenantId: string,
    @Param('branchId') branchId: string,
  ) {
    return this.inventoryService.getInventory(tenantId || 'demo-gourmet', branchId);
  }

  @Post('branch/:branchId')
  @Public()
  @ApiOperation({ summary: 'Add inventory item' })
  async createItem(
    @Headers('x-tenant-id') tenantId: string,
    @Param('branchId') branchId: string,
    @Body()
    body: {
      name: string;
      unit: string;
      quantity: number;
      minReorderLevel?: number;
      unitCost?: number;
    },
  ) {
    return this.inventoryService.createInventoryItem(tenantId || 'demo-gourmet', branchId, body);
  }

  @Patch(':itemId/stock')
  @Public()
  @ApiOperation({ summary: 'Update item stock level' })
  async updateStock(
    @Headers('x-tenant-id') tenantId: string,
    @Param('itemId') itemId: string,
    @Body() body: { quantity: number },
  ) {
    return this.inventoryService.updateStock(tenantId || 'demo-gourmet', itemId, body.quantity);
  }

  @Get('suppliers')
  @Public()
  @ApiOperation({ summary: 'Get suppliers' })
  async getSuppliers(@Headers('x-tenant-id') tenantId: string) {
    return this.inventoryService.getSuppliers(tenantId || 'demo-gourmet');
  }

  @Post('suppliers')
  @Public()
  @ApiOperation({ summary: 'Create supplier' })
  async createSupplier(
    @Headers('x-tenant-id') tenantId: string,
    @Body()
    body: {
      name: string;
      contactPerson?: string;
      email?: string;
      phone?: string;
      address?: string;
    },
  ) {
    return this.inventoryService.createSupplier(tenantId || 'demo-gourmet', body);
  }

  @Get('purchase-orders/branch/:branchId')
  @Public()
  @ApiOperation({ summary: 'Get purchase orders' })
  async getPurchaseOrders(
    @Headers('x-tenant-id') tenantId: string,
    @Param('branchId') branchId: string,
  ) {
    return this.inventoryService.getPurchaseOrders(tenantId || 'demo-gourmet', branchId);
  }

  @Post('purchase-orders/branch/:branchId')
  @Public()
  @ApiOperation({ summary: 'Create purchase order' })
  async createPurchaseOrder(
    @Headers('x-tenant-id') tenantId: string,
    @Param('branchId') branchId: string,
    @Body() body: { supplierId: string; totalCost: number; items?: any[] },
  ) {
    return this.inventoryService.createPurchaseOrder(tenantId || 'demo-gourmet', branchId, body);
  }
}

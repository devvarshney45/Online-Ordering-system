import { PrismaService } from '../../common/prisma.service';
export declare class InventoryService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getInventory(tenantId: string, branchId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        branchId: string;
        sku: string | null;
        quantity: import("@prisma/client/runtime/library").Decimal;
        unit: string;
        minReorderLevel: import("@prisma/client/runtime/library").Decimal;
        unitCost: import("@prisma/client/runtime/library").Decimal;
    }[]>;
    createInventoryItem(tenantId: string, branchId: string, data: {
        name: string;
        unit: string;
        quantity: number;
        minReorderLevel?: number;
        unitCost?: number;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        branchId: string;
        sku: string | null;
        quantity: import("@prisma/client/runtime/library").Decimal;
        unit: string;
        minReorderLevel: import("@prisma/client/runtime/library").Decimal;
        unitCost: import("@prisma/client/runtime/library").Decimal;
    }>;
    updateStock(tenantId: string, itemId: string, quantity: number): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        branchId: string;
        sku: string | null;
        quantity: import("@prisma/client/runtime/library").Decimal;
        unit: string;
        minReorderLevel: import("@prisma/client/runtime/library").Decimal;
        unitCost: import("@prisma/client/runtime/library").Decimal;
    }>;
    getSuppliers(tenantId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        email: string | null;
        phone: string | null;
        address: string | null;
        contactPerson: string | null;
    }[]>;
    createSupplier(tenantId: string, data: {
        name: string;
        contactPerson?: string;
        email?: string;
        phone?: string;
        address?: string;
    }): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        email: string | null;
        phone: string | null;
        address: string | null;
        contactPerson: string | null;
    }>;
    getPurchaseOrders(tenantId: string, branchId: string): Promise<({
        supplier: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            email: string | null;
            phone: string | null;
            address: string | null;
            contactPerson: string | null;
        };
    } & {
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        items: import("@prisma/client/runtime/library").JsonValue;
        tenantId: string;
        branchId: string;
        orderNumber: string;
        supplierId: string;
        totalCost: import("@prisma/client/runtime/library").Decimal;
    })[]>;
    createPurchaseOrder(tenantId: string, branchId: string, data: {
        supplierId: string;
        totalCost: number;
        items?: any[];
    }): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        items: import("@prisma/client/runtime/library").JsonValue;
        tenantId: string;
        branchId: string;
        orderNumber: string;
        supplierId: string;
        totalCost: import("@prisma/client/runtime/library").Decimal;
    }>;
    deductOrderInventory(tenantId: string, branchId: string, items: {
        menuItemId: string;
        quantity: number;
    }[]): Promise<void>;
}

import { PrismaService } from '../../common/prisma.service';
export declare class TablesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getBranchTables(tenantId: string, branchId: string): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        branchId: string;
        qrCodeId: string | null;
        tableNumber: string;
        capacity: number;
    }[]>;
    createTable(tenantId: string, branchId: string, data: {
        tableNumber: string;
        capacity?: number;
    }): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        branchId: string;
        qrCodeId: string | null;
        tableNumber: string;
        capacity: number;
    }>;
    updateTableStatus(tenantId: string, tableId: string, status: 'VACANT' | 'OCCUPIED' | 'RESERVED'): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        branchId: string;
        qrCodeId: string | null;
        tableNumber: string;
        capacity: number;
    }>;
    getReservations(tenantId: string, branchId: string): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        branchId: string;
        notes: string | null;
        tableNumber: string | null;
        customerName: string;
        customerEmail: string;
        customerPhone: string;
        guestCount: number;
        reservationTime: Date;
    }[]>;
    createReservation(tenantId: string, branchId: string, data: {
        customerName: string;
        customerEmail: string;
        customerPhone: string;
        guestCount: number;
        reservationTime: string;
        notes?: string;
    }): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        branchId: string;
        notes: string | null;
        tableNumber: string | null;
        customerName: string;
        customerEmail: string;
        customerPhone: string;
        guestCount: number;
        reservationTime: Date;
    }>;
}

import { TablesService } from './tables.service';
export declare class TablesController {
    private readonly tablesService;
    constructor(tablesService: TablesService);
    getTables(tenantId: string, branchId: string): Promise<{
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
    createTable(tenantId: string, branchId: string, body: {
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
    updateStatus(tenantId: string, tableId: string, body: {
        status: 'VACANT' | 'OCCUPIED' | 'RESERVED';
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
    createReservation(tenantId: string, branchId: string, body: {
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

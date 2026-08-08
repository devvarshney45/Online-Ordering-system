import { ShiftsService } from './shifts.service';
export declare class ShiftsController {
    private readonly shiftsService;
    constructor(shiftsService: ShiftsService);
    clockIn(tenantId: string, body: {
        branchId: string;
        userId: string;
        userName: string;
    }): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        tenantId: string;
        branchId: string;
        userId: string;
        notes: string | null;
        userName: string;
        clockIn: Date;
        clockOut: Date | null;
    }>;
    clockOut(tenantId: string, shiftId: string, body: {
        notes?: string;
    }): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        tenantId: string;
        branchId: string;
        userId: string;
        notes: string | null;
        userName: string;
        clockIn: Date;
        clockOut: Date | null;
    }>;
    getActiveShifts(tenantId: string, branchId: string): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        tenantId: string;
        branchId: string;
        userId: string;
        notes: string | null;
        userName: string;
        clockIn: Date;
        clockOut: Date | null;
    }[]>;
    openCashDrawer(tenantId: string, body: {
        branchId: string;
        cashierId: string;
        cashierName: string;
        floatAmount: number;
    }): Promise<{
        status: string;
        id: string;
        tenantId: string;
        branchId: string;
        notes: string | null;
        cashierId: string;
        cashierName: string;
        openingFloat: import("@prisma/client/runtime/library").Decimal;
        expectedCash: import("@prisma/client/runtime/library").Decimal;
        actualCash: import("@prisma/client/runtime/library").Decimal;
        difference: import("@prisma/client/runtime/library").Decimal;
        openedAt: Date;
        closedAt: Date | null;
    }>;
    closeCashDrawer(tenantId: string, id: string, body: {
        actualCash: number;
        expectedCash: number;
        notes?: string;
    }): Promise<{
        status: string;
        id: string;
        tenantId: string;
        branchId: string;
        notes: string | null;
        cashierId: string;
        cashierName: string;
        openingFloat: import("@prisma/client/runtime/library").Decimal;
        expectedCash: import("@prisma/client/runtime/library").Decimal;
        actualCash: import("@prisma/client/runtime/library").Decimal;
        difference: import("@prisma/client/runtime/library").Decimal;
        openedAt: Date;
        closedAt: Date | null;
    }>;
}

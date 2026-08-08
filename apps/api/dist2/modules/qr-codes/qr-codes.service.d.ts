import { PrismaService } from '../../common/prisma.service';
export declare class QrCodesService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    validateForOrder(tenantId: string, qrCodeId: string, branchId?: string): Promise<{
        branch: {
            code: string;
            id: string;
            name: string;
        };
    } & {
        status: import(".prisma/client").$Enums.RecordStatus;
        code: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        branchId: string;
        tableNumber: string | null;
        label: string | null;
        isActive: boolean;
    }>;
    createForBranch(tenantId: string, branchId: string, context?: {
        label?: string;
        tableNumber?: string;
    }): Promise<{
        code: string;
        status: import(".prisma/client").$Enums.RecordStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        branchId: string;
        tableNumber: string | null;
        label: string | null;
        isActive: boolean;
    }>;
    findAllForTenant(tenantId: string): Promise<({
        branch: {
            code: string;
            id: string;
            name: string;
        };
    } & {
        status: import(".prisma/client").$Enums.RecordStatus;
        code: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        branchId: string;
        tableNumber: string | null;
        label: string | null;
        isActive: boolean;
    })[]>;
}

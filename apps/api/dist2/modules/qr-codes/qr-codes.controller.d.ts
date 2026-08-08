import { QrCodesService } from './qr-codes.service';
import { CreateQrCodeDto } from './dto/qr-codes.dto';
export declare class QrCodesController {
    private readonly qrCodesService;
    constructor(qrCodesService: QrCodesService);
    create(tenantId: string, dto: CreateQrCodeDto): Promise<{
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
    findAll(tenantId: string): Promise<({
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
    validate(tenantId: string, id: string): Promise<{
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
}

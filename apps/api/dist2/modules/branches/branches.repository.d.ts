import { PrismaService } from '../../common/prisma.service';
import { CreateBranchDto, UpdateBranchDto } from './dto/branches.dto';
export declare class BranchesRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(tenantId: string, dto: CreateBranchDto): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        code: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        phone: string | null;
        address: string;
        openingTime: string | null;
        closingTime: string | null;
        isOrderingPaused: boolean;
    }>;
    findAll(tenantId: string): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        code: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        phone: string | null;
        address: string;
        openingTime: string | null;
        closingTime: string | null;
        isOrderingPaused: boolean;
    }[]>;
    findById(tenantId: string, id: string): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        code: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        phone: string | null;
        address: string;
        openingTime: string | null;
        closingTime: string | null;
        isOrderingPaused: boolean;
    } | null>;
    findByCode(tenantId: string, code: string): Promise<{
        status: import(".prisma/client").$Enums.RecordStatus;
        code: string;
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        phone: string | null;
        address: string;
        openingTime: string | null;
        closingTime: string | null;
        isOrderingPaused: boolean;
    } | null>;
    update(tenantId: string, id: string, dto: UpdateBranchDto): Promise<import(".prisma/client").Prisma.BatchPayload>;
    softDelete(tenantId: string, id: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
}

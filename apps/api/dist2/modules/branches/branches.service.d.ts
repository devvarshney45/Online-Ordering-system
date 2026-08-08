import { BranchesRepository } from './branches.repository';
import { CreateBranchDto, UpdateBranchDto } from './dto/branches.dto';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';
export declare class BranchesService {
    private readonly repository;
    private readonly prisma;
    private readonly tenantCache;
    constructor(repository: BranchesRepository, prisma: PrismaService, tenantCache: TenantCacheService);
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
    findOne(tenantId: string, id: string): Promise<{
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
    update(tenantId: string, id: string, dto: UpdateBranchDto): Promise<{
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
    remove(tenantId: string, id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    private resolveTenantId;
}

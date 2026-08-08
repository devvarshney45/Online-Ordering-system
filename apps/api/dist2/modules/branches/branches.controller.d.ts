import { BranchesService } from './branches.service';
import { CreateBranchDto, UpdateBranchDto } from './dto/branches.dto';
import { JwtPayload } from '../../common/decorators/current-user.decorator';
export declare class BranchesController {
    private readonly branchesService;
    constructor(branchesService: BranchesService);
    create(user: JwtPayload, dto: CreateBranchDto): Promise<{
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
    findAll(user: JwtPayload): Promise<{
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
    getBranches(tenantId: string): Promise<{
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
    findOne(user: JwtPayload, id: string): Promise<{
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
    update(user: JwtPayload, id: string, dto: UpdateBranchDto): Promise<{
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
    remove(user: JwtPayload, id: string): Promise<{
        success: boolean;
        message: string;
    }>;
}

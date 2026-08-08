import { RecordStatus } from '@prisma/client';
export declare class CreateBranchDto {
    name: string;
    code: string;
    address: string;
    phone?: string;
    openingTime?: string;
    closingTime?: string;
    isOrderingPaused?: boolean;
    status?: RecordStatus;
}
export declare class UpdateBranchDto {
    name?: string;
    code?: string;
    address?: string;
    phone?: string;
    openingTime?: string;
    closingTime?: string;
    isOrderingPaused?: boolean;
    status?: RecordStatus;
}

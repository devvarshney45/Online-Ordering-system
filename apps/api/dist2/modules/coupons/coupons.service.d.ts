import { PrismaService } from '../../common/prisma.service';
export declare class CouponsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    validate(tenantId: string, code: string, subtotal: number): Promise<{
        code: string;
        discountType: string;
        discountValue: number;
        discountAmount: number;
        remainingUsage: number | null;
    }>;
}

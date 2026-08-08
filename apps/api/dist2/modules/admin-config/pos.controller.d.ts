import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../../common/prisma.service';
interface PosOrderPayload {
    orderId: string;
    externalPosId?: string;
    posStatus?: string;
}
export declare class PosController {
    private readonly prisma;
    private readonly eventEmitter;
    private readonly logger;
    constructor(prisma: PrismaService, eventEmitter: EventEmitter2);
    syncToPos(tenantId: string, body: PosOrderPayload): Promise<{
        success: boolean;
        orderId: string;
        externalPosId: string;
        posStatus: string;
        syncedAt: string;
        message: string;
    }>;
    receivePosWebhook(body: {
        orderId: string;
        posStatus: string;
        tenantId: string;
    }): Promise<{
        received: boolean;
        timestamp: string;
    }>;
    syncInventory(tenantId: string, body: {
        items: Array<{
            menuItemId: string;
            isAvailable: boolean;
        }>;
    }): Promise<{
        success: boolean;
        results: {
            menuItemId: string;
            updated: boolean;
        }[];
        syncedAt: string;
    }>;
}
export {};

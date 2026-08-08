import { PosService } from './pos.service';
export declare class PosController {
    private readonly posService;
    constructor(posService: PosService);
    handleWebhook(body: {
        orderId: string;
        status: string;
        posTransactionId?: string;
    }): Promise<{
        received: boolean;
        processed: boolean;
        posTransactionId: string;
    }>;
}

export interface PosOrderPayload {
    orderId: string;
    orderNumber: string;
    tenantId: string;
    branchId: string;
    totalAmount?: number;
}
export interface PosAdapter {
    syncOrder(payload: PosOrderPayload): Promise<{
        success: boolean;
        posReference?: string;
    }>;
    syncStatus(orderId: string, status: string): Promise<{
        success: boolean;
    }>;
}
export declare class MockPosAdapter implements PosAdapter {
    private readonly logger;
    syncOrder(payload: PosOrderPayload): Promise<{
        success: boolean;
        posReference?: string;
    }>;
    syncStatus(orderId: string, status: string): Promise<{
        success: boolean;
    }>;
}
export declare class PosService {
    private readonly posAdapter;
    private readonly logger;
    constructor(posAdapter: MockPosAdapter);
    handleOrderCreated(payload: PosOrderPayload): Promise<void>;
    handleOrderStatusChanged(payload: {
        orderId: string;
        newStatus: string;
    }): Promise<void>;
    processWebhook(payload: {
        orderId: string;
        status: string;
        posTransactionId?: string;
    }): Promise<{
        received: boolean;
        processed: boolean;
        posTransactionId: string;
    }>;
}

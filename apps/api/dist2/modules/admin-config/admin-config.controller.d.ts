import { AdminConfigService, TenantConfig } from './admin-config.service';
import { JwtPayload } from '../../common/decorators/current-user.decorator';
export declare class AdminConfigController {
    private readonly adminConfigService;
    constructor(adminConfigService: AdminConfigService);
    getConfig(tenantId?: string): Promise<TenantConfig>;
    updateConfig(tenantId: string | undefined, body: Partial<TenantConfig>, user: JwtPayload): Promise<{
        message: string;
        config: TenantConfig;
    }>;
    getAuditLogs(tenantId?: string, limit?: number): Promise<({
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        tenantId: string;
        userId: string | null;
        action: string;
        entity: string;
        entityId: string | null;
        details: string | null;
    })[]>;
    getGatewayConfig(tenantId?: string): Promise<{
        tenantId: string;
        paymentProvider: string;
        hasPaymentKey: boolean;
        notificationProvider: string;
        hasNotificationKey: boolean;
        isUsingGlobalFallback: boolean;
        updatedAt?: undefined;
    } | {
        tenantId: string;
        paymentProvider: string;
        hasPaymentKey: boolean;
        notificationProvider: string;
        hasNotificationKey: boolean;
        isUsingGlobalFallback: boolean;
        updatedAt: Date;
    }>;
    setGatewayConfig(tenantId: string | undefined, body: {
        paymentProvider?: string;
        paymentKey?: string;
        notificationProvider?: string;
        notificationKey?: string;
    }, user: JwtPayload): Promise<{
        tenantId: string;
        paymentProvider: string;
        hasPaymentKey: boolean;
        notificationProvider: string;
        hasNotificationKey: boolean;
        updatedAt: Date;
    }>;
}

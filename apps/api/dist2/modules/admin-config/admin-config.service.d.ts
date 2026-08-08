import { PrismaService } from '../../common/prisma.service';
export interface TenantConfig {
    maintenanceMode: boolean;
    isOrderingPaused: boolean;
    supportedCurrencies: string[];
    taxRateDefault: number;
    businessHours?: Array<{
        day: string;
        isOpen: boolean;
        openTime: string;
        closeTime: string;
    }>;
    deliveryZones?: Array<{
        id: string;
        name: string;
        minDistance: number;
        maxDistance: number;
        deliveryFee: number;
        estimatedMinutes: number;
    }>;
}
export declare class AdminConfigService {
    private readonly prisma;
    private tenantConfigs;
    constructor(prisma: PrismaService);
    getConfig(tenantId?: string): TenantConfig;
    updateConfig(tenantId: string | undefined, update: Partial<TenantConfig>, userId?: string): TenantConfig;
    isOrderingPaused(tenantId?: string): boolean;
    logAuditAction(tenantId: string, userId: string | undefined, action: string, entity: string, entityId?: string, details?: string): Promise<void>;
    getAuditLogs(tenantId: string, limit?: number): Promise<({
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
    setGatewayConfig(tenantId: string, dto: {
        paymentProvider?: string;
        paymentKey?: string;
        notificationProvider?: string;
        notificationKey?: string;
    }, userId?: string): Promise<{
        tenantId: string;
        paymentProvider: string;
        hasPaymentKey: boolean;
        notificationProvider: string;
        hasNotificationKey: boolean;
        updatedAt: Date;
    }>;
    getGatewayConfig(tenantId: string): Promise<{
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
    resolvePaymentKey(tenantId: string): Promise<string | null>;
}

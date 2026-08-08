"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminConfigService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const crypto = require("crypto");
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'supersecretkey32chars1234567890';
function encryptSecret(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)), iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
}
function decryptSecret(text) {
    const textParts = text.split(':');
    const iv = Buffer.from(textParts.shift(), 'hex');
    const encryptedText = Buffer.from(textParts.join(':'), 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)), iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
}
let AdminConfigService = class AdminConfigService {
    prisma;
    tenantConfigs = new Map();
    constructor(prisma) {
        this.prisma = prisma;
    }
    getConfig(tenantId = 'demo-gourmet') {
        if (!this.tenantConfigs.has(tenantId)) {
            this.tenantConfigs.set(tenantId, {
                maintenanceMode: false,
                isOrderingPaused: false,
                supportedCurrencies: ['USD', 'EUR', 'GBP'],
                taxRateDefault: 0.08,
            });
        }
        return this.tenantConfigs.get(tenantId);
    }
    updateConfig(tenantId = 'demo-gourmet', update, userId) {
        const current = this.getConfig(tenantId);
        const updated = { ...current, ...update };
        this.tenantConfigs.set(tenantId, updated);
        this.logAuditAction(tenantId, userId, 'UPDATE_CONFIG', 'TenantConfig', tenantId, JSON.stringify(update));
        return updated;
    }
    isOrderingPaused(tenantId = 'demo-gourmet') {
        return this.getConfig(tenantId).isOrderingPaused ?? false;
    }
    async logAuditAction(tenantId, userId, action, entity, entityId, details) {
        try {
            await this.prisma.auditLog.create({
                data: {
                    tenantId,
                    userId,
                    action,
                    entity,
                    entityId,
                    details,
                },
            });
        }
        catch (err) {
            console.error(`Failed to log audit action: ${err.message}`);
        }
    }
    async getAuditLogs(tenantId, limit = 50) {
        return this.prisma.auditLog.findMany({
            where: { tenantId },
            take: limit,
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { id: true, email: true, role: true } } },
        });
    }
    async setGatewayConfig(tenantId, dto, userId) {
        const encryptedPaymentKey = dto.paymentKey ? encryptSecret(dto.paymentKey) : undefined;
        const encryptedNotificationKey = dto.notificationKey ? encryptSecret(dto.notificationKey) : undefined;
        const config = await this.prisma.tenantGatewayConfig.upsert({
            where: { tenantId },
            create: {
                tenantId,
                paymentProvider: dto.paymentProvider || 'STRIPE',
                encryptedPaymentKey,
                notificationProvider: dto.notificationProvider || 'TWILIO',
                encryptedNotificationKey,
            },
            update: {
                ...(dto.paymentProvider && { paymentProvider: dto.paymentProvider }),
                ...(encryptedPaymentKey && { encryptedPaymentKey }),
                ...(dto.notificationProvider && { notificationProvider: dto.notificationProvider }),
                ...(encryptedNotificationKey && { encryptedNotificationKey }),
            },
        });
        await this.logAuditAction(tenantId, userId, 'UPDATE_GATEWAY_CONFIG', 'TenantGatewayConfig', config.id, `PaymentProvider: ${config.paymentProvider}`);
        return {
            tenantId: config.tenantId,
            paymentProvider: config.paymentProvider,
            hasPaymentKey: !!config.encryptedPaymentKey,
            notificationProvider: config.notificationProvider,
            hasNotificationKey: !!config.encryptedNotificationKey,
            updatedAt: config.updatedAt,
        };
    }
    async getGatewayConfig(tenantId) {
        const config = await this.prisma.tenantGatewayConfig.findUnique({
            where: { tenantId },
        });
        if (!config) {
            return {
                tenantId,
                paymentProvider: 'STRIPE (Default)',
                hasPaymentKey: false,
                notificationProvider: 'TWILIO (Default)',
                hasNotificationKey: false,
                isUsingGlobalFallback: true,
            };
        }
        return {
            tenantId: config.tenantId,
            paymentProvider: config.paymentProvider,
            hasPaymentKey: !!config.encryptedPaymentKey,
            notificationProvider: config.notificationProvider,
            hasNotificationKey: !!config.encryptedNotificationKey,
            isUsingGlobalFallback: !config.encryptedPaymentKey,
            updatedAt: config.updatedAt,
        };
    }
    async resolvePaymentKey(tenantId) {
        const config = await this.prisma.tenantGatewayConfig.findUnique({
            where: { tenantId },
        });
        if (config?.encryptedPaymentKey) {
            try {
                return decryptSecret(config.encryptedPaymentKey);
            }
            catch (err) {
                console.error(`Failed to decrypt payment key for tenant ${tenantId}`);
            }
        }
        return process.env.STRIPE_SECRET_KEY || null;
    }
};
exports.AdminConfigService = AdminConfigService;
exports.AdminConfigService = AdminConfigService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminConfigService);
//# sourceMappingURL=admin-config.service.js.map
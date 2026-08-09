import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import * as crypto from 'crypto';

export interface TenantConfig {
  maintenanceMode: boolean;
  isOrderingPaused: boolean;
  supportedCurrencies: string[];
  taxRateDefault: number;
  businessHours?: Array<{ day: string; isOpen: boolean; openTime: string; closeTime: string }>;
  deliveryZones?: Array<{
    id: string;
    name: string;
    minDistance: number;
    maxDistance: number;
    deliveryFee: number;
    estimatedMinutes: number;
  }>;
}

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'supersecretkey32chars1234567890';

function encryptSecret(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(
    'aes-256-cbc',
    Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)),
    iv,
  );
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decryptSecret(text: string): string {
  const textParts = text.split(':');
  const iv = Buffer.from(textParts.shift()!, 'hex');
  const encryptedText = Buffer.from(textParts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv(
    'aes-256-cbc',
    Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)),
    iv,
  );
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

@Injectable()
export class AdminConfigService {
  private tenantConfigs: Map<string, TenantConfig> = new Map();

  constructor(private readonly prisma: PrismaService) {}

  getConfig(tenantId: string = 'demo-gourmet'): TenantConfig {
    if (!this.tenantConfigs.has(tenantId)) {
      this.tenantConfigs.set(tenantId, {
        maintenanceMode: false,
        isOrderingPaused: false,
        supportedCurrencies: ['USD', 'EUR', 'GBP'],
        taxRateDefault: 0.08,
      });
    }
    return this.tenantConfigs.get(tenantId)!;
  }

  updateConfig(
    tenantId: string = 'demo-gourmet',
    update: Partial<TenantConfig>,
    userId?: string,
  ): TenantConfig {
    const current = this.getConfig(tenantId);
    const updated = { ...current, ...update };
    this.tenantConfigs.set(tenantId, updated);

    this.logAuditAction(
      tenantId,
      userId,
      'UPDATE_CONFIG',
      'TenantConfig',
      tenantId,
      JSON.stringify(update),
    );
    return updated;
  }

  isOrderingPaused(tenantId: string = 'demo-gourmet'): boolean {
    return this.getConfig(tenantId).isOrderingPaused ?? false;
  }

  async logAuditAction(
    tenantId: string,
    userId: string | undefined,
    action: string,
    entity: string,
    entityId?: string,
    details?: string,
  ) {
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
    } catch (err) {
      console.error(`Failed to log audit action: ${(err as Error).message}`);
    }
  }

  async getAuditLogs(tenantId: string, limit: number = 50) {
    return this.prisma.auditLog.findMany({
      where: { tenantId },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, email: true, role: true } } },
    });
  }

  async setGatewayConfig(
    tenantId: string,
    dto: {
      paymentProvider?: string;
      paymentKey?: string;
      notificationProvider?: string;
      notificationKey?: string;
    },
    userId?: string,
  ) {
    const encryptedPaymentKey = dto.paymentKey ? encryptSecret(dto.paymentKey) : undefined;
    const encryptedNotificationKey = dto.notificationKey
      ? encryptSecret(dto.notificationKey)
      : undefined;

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

    await this.logAuditAction(
      tenantId,
      userId,
      'UPDATE_GATEWAY_CONFIG',
      'TenantGatewayConfig',
      config.id,
      `PaymentProvider: ${config.paymentProvider}`,
    );

    return {
      tenantId: config.tenantId,
      paymentProvider: config.paymentProvider,
      hasPaymentKey: !!config.encryptedPaymentKey,
      notificationProvider: config.notificationProvider,
      hasNotificationKey: !!config.encryptedNotificationKey,
      updatedAt: config.updatedAt,
    };
  }

  async getGatewayConfig(tenantId: string) {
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

  async resolvePaymentKey(tenantId: string): Promise<string | null> {
    const config = await this.prisma.tenantGatewayConfig.findUnique({
      where: { tenantId },
    });

    if (config?.encryptedPaymentKey) {
      try {
        return decryptSecret(config.encryptedPaymentKey);
      } catch (err) {
        console.error(`Failed to decrypt payment key for tenant ${tenantId}`);
      }
    }

    return process.env.STRIPE_SECRET_KEY || null;
  }
}

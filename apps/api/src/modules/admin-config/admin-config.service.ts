import { Injectable } from '@nestjs/common';

export interface TenantConfig {
  maintenanceMode: boolean;
  isOrderingPaused: boolean;
  supportedCurrencies: string[];
  taxRateDefault: number;
  businessHours?: Array<{ day: string; isOpen: boolean; openTime: string; closeTime: string }>;
  deliveryZones?: Array<{ id: string; name: string; minDistance: number; maxDistance: number; deliveryFee: number; estimatedMinutes: number }>;
}

@Injectable()
export class AdminConfigService {
  private tenantConfigs: Map<string, TenantConfig> = new Map();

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

  updateConfig(tenantId: string = 'demo-gourmet', update: Partial<TenantConfig>): TenantConfig {
    const current = this.getConfig(tenantId);
    const updated = { ...current, ...update };
    this.tenantConfigs.set(tenantId, updated);
    return updated;
  }

  isOrderingPaused(tenantId: string = 'demo-gourmet'): boolean {
    return this.getConfig(tenantId).isOrderingPaused ?? false;
  }
}

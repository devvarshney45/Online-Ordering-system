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
exports.TenantCacheService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
let TenantCacheService = class TenantCacheService {
    prisma;
    cache = new Map();
    TTL_MS = 5 * 60 * 1000;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async resolveTenantId(tenantIdentifier) {
        if (!tenantIdentifier)
            return null;
        if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantIdentifier)) {
            return tenantIdentifier;
        }
        const now = Date.now();
        const cached = this.cache.get(tenantIdentifier);
        if (cached && cached.expiresAt > now) {
            return cached.id;
        }
        const tenant = await this.prisma.tenant.findUnique({
            where: { slug: tenantIdentifier },
            select: { id: true },
        });
        if (!tenant)
            return null;
        this.cache.set(tenantIdentifier, { id: tenant.id, expiresAt: now + this.TTL_MS });
        return tenant.id;
    }
    warmCache(slug, uuid) {
        this.cache.set(slug, { id: uuid, expiresAt: Date.now() + this.TTL_MS });
    }
    invalidate(slug) {
        this.cache.delete(slug);
    }
};
exports.TenantCacheService = TenantCacheService;
exports.TenantCacheService = TenantCacheService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TenantCacheService);
//# sourceMappingURL=tenant-cache.service.js.map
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
exports.BranchesService = void 0;
const common_1 = require("@nestjs/common");
const branches_repository_1 = require("./branches.repository");
const prisma_service_1 = require("../../common/prisma.service");
const tenant_cache_service_1 = require("../../common/tenant-cache.service");
let BranchesService = class BranchesService {
    repository;
    prisma;
    tenantCache;
    constructor(repository, prisma, tenantCache) {
        this.repository = repository;
        this.prisma = prisma;
        this.tenantCache = tenantCache;
    }
    async create(tenantId, dto) {
        const resolvedTenantId = await this.resolveTenantId(tenantId || 'demo-gourmet');
        let code = dto.code;
        const existing = await this.repository.findByCode(resolvedTenantId, code);
        if (existing) {
            code = `${code}-${Math.floor(100 + Math.random() * 900)}`;
        }
        return this.repository.create(resolvedTenantId, { ...dto, code });
    }
    async findAll(tenantId) {
        const resolvedTenantId = await this.resolveTenantId(tenantId);
        return this.repository.findAll(resolvedTenantId);
    }
    async findOne(tenantId, id) {
        const resolvedTenantId = await this.resolveTenantId(tenantId);
        const branch = await this.repository.findById(resolvedTenantId, id);
        if (!branch) {
            throw new common_1.NotFoundException(`Branch with ID '${id}' not found`);
        }
        return branch;
    }
    async update(tenantId, id, dto) {
        const resolvedTenantId = await this.resolveTenantId(tenantId);
        await this.findOne(resolvedTenantId, id);
        if (dto.code) {
            const existing = await this.repository.findByCode(resolvedTenantId, dto.code);
            if (existing && existing.id !== id) {
                throw new common_1.ConflictException(`Branch with code '${dto.code}' already exists`);
            }
        }
        await this.repository.update(resolvedTenantId, id, dto);
        return this.findOne(resolvedTenantId, id);
    }
    async remove(tenantId, id) {
        const resolvedTenantId = await this.resolveTenantId(tenantId);
        await this.findOne(resolvedTenantId, id);
        await this.repository.softDelete(resolvedTenantId, id);
        return { success: true, message: 'Branch deleted successfully' };
    }
    async resolveTenantId(tenantId) {
        const resolved = await this.tenantCache.resolveTenantId(tenantId);
        if (!resolved) {
            throw new common_1.NotFoundException(`Tenant with slug or ID '${tenantId}' not found`);
        }
        return resolved;
    }
};
exports.BranchesService = BranchesService;
exports.BranchesService = BranchesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [branches_repository_1.BranchesRepository,
        prisma_service_1.PrismaService,
        tenant_cache_service_1.TenantCacheService])
], BranchesService);
//# sourceMappingURL=branches.service.js.map
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { BranchesRepository } from './branches.repository';
import { CreateBranchDto, UpdateBranchDto } from './dto/branches.dto';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';

@Injectable()
export class BranchesService {
    constructor(
        private readonly repository: BranchesRepository,
        private readonly prisma: PrismaService,
        private readonly tenantCache: TenantCacheService,
    ) { }

    async create(tenantId: string, dto: CreateBranchDto) {
        const resolvedTenantId = await this.resolveTenantId(tenantId || 'demo-gourmet');
        let code = dto.code;
        const existing = await this.repository.findByCode(resolvedTenantId, code);
        if (existing) {
            code = `${code}-${Math.floor(100 + Math.random() * 900)}`;
        }
        return this.repository.create(resolvedTenantId, { ...dto, code });
    }

    async findAll(tenantId: string) {
        const resolvedTenantId = await this.resolveTenantId(tenantId);
        return this.repository.findAll(resolvedTenantId);
    }

    async findOne(tenantId: string, id: string) {
        const resolvedTenantId = await this.resolveTenantId(tenantId);
        const branch = await this.repository.findById(resolvedTenantId, id);
        if (!branch) {
            throw new NotFoundException(`Branch with ID '${id}' not found`);
        }
        return branch;
    }

    async update(tenantId: string, id: string, dto: UpdateBranchDto) {
        const resolvedTenantId = await this.resolveTenantId(tenantId);
        await this.findOne(resolvedTenantId, id);
        if (dto.code) {
            const existing = await this.repository.findByCode(resolvedTenantId, dto.code);
            if (existing && existing.id !== id) {
                throw new ConflictException(`Branch with code '${dto.code}' already exists`);
            }
        }
        await this.repository.update(resolvedTenantId, id, dto);
        return this.findOne(resolvedTenantId, id);
    }

    async remove(tenantId: string, id: string) {
        const resolvedTenantId = await this.resolveTenantId(tenantId);
        await this.findOne(resolvedTenantId, id);
        await this.repository.softDelete(resolvedTenantId, id);
        return { success: true, message: 'Branch deleted successfully' };
    }

    private async resolveTenantId(tenantId: string): Promise<string> {
        const resolved = await this.tenantCache.resolveTenantId(tenantId);
        if (!resolved) {
            throw new NotFoundException(`Tenant with slug or ID '${tenantId}' not found`);
        }
        return resolved;
    }
}

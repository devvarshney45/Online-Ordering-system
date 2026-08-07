import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { BranchesRepository } from './branches.repository';
import { CreateBranchDto, UpdateBranchDto } from './dto/branches.dto';

@Injectable()
export class BranchesService {
    constructor(private readonly repository: BranchesRepository) { }

    async create(tenantId: string, dto: CreateBranchDto) {
        const existing = await this.repository.findByCode(tenantId, dto.code);
        if (existing) {
            throw new ConflictException(`Branch with code '${dto.code}' already exists`);
        }
        return this.repository.create(tenantId, dto);
    }

    async findAll(tenantId: string) {
        return this.repository.findAll(tenantId);
    }

    async findOne(tenantId: string, id: string) {
        const branch = await this.repository.findById(tenantId, id);
        if (!branch) {
            throw new NotFoundException(`Branch with ID '${id}' not found`);
        }
        return branch;
    }

    async update(tenantId: string, id: string, dto: UpdateBranchDto) {
        await this.findOne(tenantId, id);
        if (dto.code) {
            const existing = await this.repository.findByCode(tenantId, dto.code);
            if (existing && existing.id !== id) {
                throw new ConflictException(`Branch with code '${dto.code}' already exists`);
            }
        }
        await this.repository.update(tenantId, id, dto);
        return this.findOne(tenantId, id);
    }

    async remove(tenantId: string, id: string) {
        await this.findOne(tenantId, id);
        await this.repository.softDelete(tenantId, id);
        return { success: true, message: 'Branch deleted successfully' };
    }
}

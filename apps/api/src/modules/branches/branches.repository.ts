import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateBranchDto, UpdateBranchDto } from './dto/branches.dto';
import { RecordStatus } from '@prisma/client';

@Injectable()
export class BranchesRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(tenantId: string, dto: CreateBranchDto) {
        return this.prisma.branch.create({
            data: {
                tenantId,
                name: dto.name,
                code: dto.code,
                address: dto.address,
                phone: dto.phone,
                status: dto.status || RecordStatus.ACTIVE,
            },
        });
    }

    async findAll(tenantId: string) {
        return this.prisma.branch.findMany({
            where: {
                tenantId,
                deletedAt: null,
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findById(tenantId: string, id: string) {
        return this.prisma.branch.findFirst({
            where: {
                id,
                tenantId,
                deletedAt: null,
            },
        });
    }

    async findByCode(tenantId: string, code: string) {
        return this.prisma.branch.findFirst({
            where: {
                tenantId,
                code,
                deletedAt: null,
            },
        });
    }

    async update(tenantId: string, id: string, dto: UpdateBranchDto) {
        return this.prisma.branch.updateMany({
            where: {
                id,
                tenantId,
                deletedAt: null,
            },
            data: {
                ...(dto.name && { name: dto.name }),
                ...(dto.code && { code: dto.code }),
                ...(dto.address && { address: dto.address }),
                ...(dto.phone !== undefined && { phone: dto.phone }),
                ...(dto.status && { status: dto.status }),
            },
        });
    }

    async softDelete(tenantId: string, id: string) {
        return this.prisma.branch.updateMany({
            where: {
                id,
                tenantId,
                deletedAt: null,
            },
            data: {
                deletedAt: new Date(),
                status: RecordStatus.INACTIVE,
            },
        });
    }
}

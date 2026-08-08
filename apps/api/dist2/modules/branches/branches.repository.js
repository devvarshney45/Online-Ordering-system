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
exports.BranchesRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const client_1 = require("@prisma/client");
let BranchesRepository = class BranchesRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(tenantId, dto) {
        return this.prisma.branch.create({
            data: {
                tenantId,
                name: dto.name,
                code: dto.code,
                address: dto.address,
                phone: dto.phone,
                status: dto.status || client_1.RecordStatus.ACTIVE,
            },
        });
    }
    async findAll(tenantId) {
        return this.prisma.branch.findMany({
            where: {
                tenantId,
                deletedAt: null,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findById(tenantId, id) {
        return this.prisma.branch.findFirst({
            where: {
                id,
                tenantId,
                deletedAt: null,
            },
        });
    }
    async findByCode(tenantId, code) {
        return this.prisma.branch.findFirst({
            where: {
                tenantId,
                code,
                deletedAt: null,
            },
        });
    }
    async update(tenantId, id, dto) {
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
    async softDelete(tenantId, id) {
        return this.prisma.branch.updateMany({
            where: {
                id,
                tenantId,
                deletedAt: null,
            },
            data: {
                deletedAt: new Date(),
                status: client_1.RecordStatus.INACTIVE,
            },
        });
    }
};
exports.BranchesRepository = BranchesRepository;
exports.BranchesRepository = BranchesRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BranchesRepository);
//# sourceMappingURL=branches.repository.js.map
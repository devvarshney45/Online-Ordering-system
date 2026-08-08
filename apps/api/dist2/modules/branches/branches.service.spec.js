"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const branches_service_1 = require("./branches.service");
const branches_repository_1 = require("./branches.repository");
const prisma_service_1 = require("../../common/prisma.service");
const tenant_cache_service_1 = require("../../common/tenant-cache.service");
const common_1 = require("@nestjs/common");
describe('BranchesService', () => {
    let service;
    let repository;
    const mockRepository = {
        create: jest.fn(),
        findAll: jest.fn(),
        findById: jest.fn(),
        findByCode: jest.fn(),
        update: jest.fn(),
        softDelete: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                branches_service_1.BranchesService,
                {
                    provide: branches_repository_1.BranchesRepository,
                    useValue: mockRepository,
                },
                { provide: prisma_service_1.PrismaService, useValue: {} },
                { provide: tenant_cache_service_1.TenantCacheService, useValue: { resolveTenantId: jest.fn(id => id) } },
            ],
        }).compile();
        service = module.get(branches_service_1.BranchesService);
        repository = module.get(branches_repository_1.BranchesRepository);
        jest.clearAllMocks();
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('create', () => {
        it('should create a branch successfully', async () => {
            const tenantId = 'tenant_1';
            const dto = { name: 'Branch 1', code: 'BR1', address: 'Address 1' };
            repository.findByCode.mockResolvedValue(null);
            repository.create.mockResolvedValue({ id: 'branch_1', tenantId, ...dto });
            const result = await service.create(tenantId, dto);
            expect(result).toEqual({ id: 'branch_1', tenantId, ...dto });
            expect(repository.findByCode).toHaveBeenCalledWith(tenantId, dto.code);
            expect(repository.create).toHaveBeenCalledWith(tenantId, dto);
        });
        it('should throw ConflictException if branch code already exists', async () => {
            const tenantId = 'tenant_1';
            const dto = { name: 'Branch 1', code: 'BR1', address: 'Address 1' };
            repository.findByCode.mockResolvedValue({ id: 'existing_branch' });
            await expect(service.create(tenantId, dto)).rejects.toThrow(common_1.ConflictException);
        });
    });
    describe('findAll', () => {
        it('should return all branches for a tenant', async () => {
            const tenantId = 'tenant_1';
            const mockBranches = [{ id: 'branch_1', tenantId, name: 'Branch 1' }];
            repository.findAll.mockResolvedValue(mockBranches);
            const result = await service.findAll(tenantId);
            expect(result).toEqual(mockBranches);
            expect(repository.findAll).toHaveBeenCalledWith(tenantId);
        });
    });
    describe('findOne', () => {
        it('should return a branch if found', async () => {
            const tenantId = 'tenant_1';
            const branchId = 'branch_1';
            const mockBranch = { id: branchId, tenantId, name: 'Branch 1' };
            repository.findById.mockResolvedValue(mockBranch);
            const result = await service.findOne(tenantId, branchId);
            expect(result).toEqual(mockBranch);
            expect(repository.findById).toHaveBeenCalledWith(tenantId, branchId);
        });
        it('should throw NotFoundException if branch not found', async () => {
            repository.findById.mockResolvedValue(null);
            await expect(service.findOne('tenant_1', 'non_existing')).rejects.toThrow(common_1.NotFoundException);
        });
    });
});
//# sourceMappingURL=branches.service.spec.js.map
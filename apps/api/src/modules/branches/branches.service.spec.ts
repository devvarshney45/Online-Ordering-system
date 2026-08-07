import { Test, TestingModule } from '@nestjs/testing';
import { BranchesService } from './branches.service';
import { BranchesRepository } from './branches.repository';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { RecordStatus } from '@prisma/client';

describe('BranchesService', () => {
    let service: BranchesService;
    let repository: jest.Mocked<BranchesRepository>;

    const mockRepository = {
        create: jest.fn(),
        findAll: jest.fn(),
        findById: jest.fn(),
        findByCode: jest.fn(),
        update: jest.fn(),
        softDelete: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                BranchesService,
                {
                    provide: BranchesRepository,
                    useValue: mockRepository,
                },
                { provide: PrismaService, useValue: {} },
                { provide: TenantCacheService, useValue: { resolveTenantId: jest.fn(id => id) } },
            ],
        }).compile();

        service = module.get<BranchesService>(BranchesService);
        repository = module.get(BranchesRepository);
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        it('should create a branch successfully', async () => {
            const tenantId = 'tenant_1';
            const dto = { name: 'Branch 1', code: 'BR1', address: 'Address 1' };
            repository.findByCode.mockResolvedValue(null as any);
            repository.create.mockResolvedValue({ id: 'branch_1', tenantId, ...dto } as any);

            const result = await service.create(tenantId, dto);
            expect(result).toEqual({ id: 'branch_1', tenantId, ...dto });
            expect(repository.findByCode).toHaveBeenCalledWith(tenantId, dto.code);
            expect(repository.create).toHaveBeenCalledWith(tenantId, dto);
        });

        it('should throw ConflictException if branch code already exists', async () => {
            const tenantId = 'tenant_1';
            const dto = { name: 'Branch 1', code: 'BR1', address: 'Address 1' };
            repository.findByCode.mockResolvedValue({ id: 'existing_branch' } as any);

            await expect(service.create(tenantId, dto)).rejects.toThrow(ConflictException);
        });
    });

    describe('findAll', () => {
        it('should return all branches for a tenant', async () => {
            const tenantId = 'tenant_1';
            const mockBranches = [{ id: 'branch_1', tenantId, name: 'Branch 1' }];
            repository.findAll.mockResolvedValue(mockBranches as any);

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
            repository.findById.mockResolvedValue(mockBranch as any);

            const result = await service.findOne(tenantId, branchId);
            expect(result).toEqual(mockBranch);
            expect(repository.findById).toHaveBeenCalledWith(tenantId, branchId);
        });

        it('should throw NotFoundException if branch not found', async () => {
            repository.findById.mockResolvedValue(null as any);
            await expect(service.findOne('tenant_1', 'non_existing')).rejects.toThrow(NotFoundException);
        });
    });
});

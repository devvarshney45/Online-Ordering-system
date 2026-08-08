"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const reporting_service_1 = require("./reporting.service");
const prisma_service_1 = require("../../common/prisma.service");
describe('ReportingService (security)', () => {
    let service;
    let prisma;
    beforeEach(async () => {
        prisma = {
            order: {
                count: jest.fn(),
                aggregate: jest.fn(),
                groupBy: jest.fn(),
            },
        };
        const moduleRef = await testing_1.Test.createTestingModule({
            providers: [
                reporting_service_1.ReportingService,
                { provide: prisma_service_1.PrismaService, useValue: prisma },
            ],
        }).compile();
        service = moduleRef.get(reporting_service_1.ReportingService);
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('getSalesReport', () => {
        it('should scope report by provided tenantId', async () => {
            prisma.order.count.mockResolvedValue(5);
            prisma.order.aggregate.mockResolvedValue({ _sum: { totalAmount: 500 } });
            prisma.order.groupBy.mockResolvedValue([]);
            const result = await service.getSalesReport('tenant-a');
            expect(prisma.order.count).toHaveBeenCalledWith({ where: { tenantId: 'tenant-a' } });
            expect(prisma.order.aggregate).toHaveBeenCalledWith({
                where: { tenantId: 'tenant-a' },
                _sum: { totalAmount: true },
            });
            expect(result.tenantId).toBe('tenant-a');
        });
        it('should not leak data when called with a different tenantId', async () => {
            prisma.order.count.mockResolvedValue(0);
            prisma.order.aggregate.mockResolvedValue({ _sum: { totalAmount: 0 } });
            prisma.order.groupBy.mockResolvedValue([]);
            const resultA = await service.getSalesReport('tenant-a');
            const resultB = await service.getSalesReport('tenant-b');
            expect(prisma.order.count).toHaveBeenNthCalledWith(1, { where: { tenantId: 'tenant-a' } });
            expect(prisma.order.count).toHaveBeenNthCalledWith(2, { where: { tenantId: 'tenant-b' } });
            expect(resultA.tenantId).toBe('tenant-a');
            expect(resultB.tenantId).toBe('tenant-b');
        });
    });
});
//# sourceMappingURL=reporting.service.spec.js.map
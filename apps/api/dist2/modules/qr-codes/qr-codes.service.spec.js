"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const qr_codes_service_1 = require("./qr-codes.service");
const prisma_service_1 = require("../../common/prisma.service");
const client_1 = require("@prisma/client");
describe('QrCodesService', () => {
    let service;
    let prisma;
    beforeEach(async () => {
        prisma = {
            qrCode: {
                findFirst: jest.fn(),
                create: jest.fn(),
            },
        };
        const module = await testing_1.Test.createTestingModule({
            providers: [qr_codes_service_1.QrCodesService, { provide: prisma_service_1.PrismaService, useValue: prisma }],
        }).compile();
        service = module.get(qr_codes_service_1.QrCodesService);
    });
    it('rejects invalid qr codes', async () => {
        prisma.qrCode.findFirst.mockResolvedValue(null);
        await expect(service.validateForOrder('tenant-1', 'qr-1', 'branch-1')).rejects.toThrow(common_1.NotFoundException);
    });
    it('rejects a qr code bound to a different branch', async () => {
        prisma.qrCode.findFirst.mockResolvedValue({
            id: 'qr-1',
            branchId: 'other-branch',
            isActive: true,
            status: client_1.RecordStatus.ACTIVE,
            deletedAt: null,
        });
        await expect(service.validateForOrder('tenant-1', 'qr-1', 'branch-1')).rejects.toThrow(common_1.BadRequestException);
    });
});
//# sourceMappingURL=qr-codes.service.spec.js.map
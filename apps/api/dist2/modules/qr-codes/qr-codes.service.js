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
var QrCodesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.QrCodesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const client_1 = require("@prisma/client");
let QrCodesService = QrCodesService_1 = class QrCodesService {
    prisma;
    logger = new common_1.Logger(QrCodesService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async validateForOrder(tenantId, qrCodeId, branchId) {
        const qrCode = await this.prisma.qrCode.findFirst({
            where: {
                tenantId,
                id: qrCodeId,
                status: client_1.RecordStatus.ACTIVE,
                isActive: true,
                deletedAt: null,
            },
            include: {
                branch: { select: { id: true, name: true, code: true } },
            },
        });
        if (!qrCode) {
            throw new common_1.NotFoundException('QR code is invalid or disabled');
        }
        if (branchId && qrCode.branchId && qrCode.branchId !== branchId) {
            throw new common_1.BadRequestException('QR code does not belong to the selected branch');
        }
        return qrCode;
    }
    async createForBranch(tenantId, branchId, context = {}) {
        const code = `qr-${branchId.slice(0, 8)}-${Date.now().toString(36)}`;
        const qrCode = await this.prisma.qrCode.create({
            data: {
                tenantId,
                branchId,
                code,
                label: context.label ?? 'Table QR',
                tableNumber: context.tableNumber ?? null,
                isActive: true,
                status: client_1.RecordStatus.ACTIVE,
            },
        });
        return { ...qrCode, code };
    }
    async findAllForTenant(tenantId) {
        return this.prisma.qrCode.findMany({
            where: {
                tenantId,
                deletedAt: null,
            },
            include: {
                branch: { select: { id: true, name: true, code: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.QrCodesService = QrCodesService;
exports.QrCodesService = QrCodesService = QrCodesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], QrCodesService);
//# sourceMappingURL=qr-codes.service.js.map
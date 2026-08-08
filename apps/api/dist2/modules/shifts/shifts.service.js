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
exports.ShiftsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
let ShiftsService = class ShiftsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async clockIn(tenantId, branchId, userId, userName) {
        return this.prisma.employeeShift.create({
            data: {
                tenantId,
                branchId,
                userId,
                userName,
                clockIn: new Date(),
                status: 'ACTIVE',
            },
        });
    }
    async clockOut(tenantId, shiftId, notes) {
        const shift = await this.prisma.employeeShift.findUnique({ where: { id: shiftId } });
        if (!shift || shift.tenantId !== tenantId) {
            throw new common_1.NotFoundException(`Shift ${shiftId} not found`);
        }
        return this.prisma.employeeShift.update({
            where: { id: shiftId },
            data: {
                clockOut: new Date(),
                status: 'COMPLETED',
                notes,
            },
        });
    }
    async getActiveShifts(tenantId, branchId) {
        return this.prisma.employeeShift.findMany({
            where: { tenantId, branchId, status: 'ACTIVE' },
            orderBy: { clockIn: 'desc' },
        });
    }
    async openCashDrawer(tenantId, branchId, cashierId, cashierName, floatAmount) {
        return this.prisma.cashReconciliation.create({
            data: {
                tenantId,
                branchId,
                cashierId,
                cashierName,
                openingFloat: floatAmount,
                openedAt: new Date(),
                status: 'OPEN',
            },
        });
    }
    async closeCashDrawer(tenantId, reconciliationId, actualCash, expectedCash, notes) {
        const rec = await this.prisma.cashReconciliation.findUnique({ where: { id: reconciliationId } });
        if (!rec || rec.tenantId !== tenantId) {
            throw new common_1.NotFoundException(`Reconciliation ${reconciliationId} not found`);
        }
        const difference = actualCash - expectedCash;
        return this.prisma.cashReconciliation.update({
            where: { id: reconciliationId },
            data: {
                actualCash,
                expectedCash,
                difference,
                closedAt: new Date(),
                status: 'CLOSED',
                notes,
            },
        });
    }
};
exports.ShiftsService = ShiftsService;
exports.ShiftsService = ShiftsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ShiftsService);
//# sourceMappingURL=shifts.service.js.map
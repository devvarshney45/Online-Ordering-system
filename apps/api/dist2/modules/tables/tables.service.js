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
exports.TablesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
let TablesService = class TablesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getBranchTables(tenantId, branchId) {
        return this.prisma.restaurantTable.findMany({
            where: { tenantId, branchId },
            orderBy: { tableNumber: 'asc' },
        });
    }
    async createTable(tenantId, branchId, data) {
        return this.prisma.restaurantTable.create({
            data: {
                tenantId,
                branchId,
                tableNumber: data.tableNumber,
                capacity: data.capacity || 4,
                status: 'VACANT',
            },
        });
    }
    async updateTableStatus(tenantId, tableId, status) {
        const table = await this.prisma.restaurantTable.findUnique({ where: { id: tableId } });
        if (!table || table.tenantId !== tenantId) {
            throw new common_1.NotFoundException(`Table ${tableId} not found`);
        }
        return this.prisma.restaurantTable.update({
            where: { id: tableId },
            data: { status },
        });
    }
    async getReservations(tenantId, branchId) {
        return this.prisma.reservation.findMany({
            where: { tenantId, branchId },
            orderBy: { reservationTime: 'asc' },
        });
    }
    async createReservation(tenantId, branchId, data) {
        return this.prisma.reservation.create({
            data: {
                tenantId,
                branchId,
                customerName: data.customerName,
                customerEmail: data.customerEmail,
                customerPhone: data.customerPhone,
                guestCount: data.guestCount,
                reservationTime: new Date(data.reservationTime),
                notes: data.notes,
                status: 'CONFIRMED',
            },
        });
    }
};
exports.TablesService = TablesService;
exports.TablesService = TablesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TablesService);
//# sourceMappingURL=tables.service.js.map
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
var KitchenService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KitchenService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const orders_service_1 = require("../orders/orders.service");
const client_1 = require("@prisma/client");
let KitchenService = KitchenService_1 = class KitchenService {
    prisma;
    ordersService;
    logger = new common_1.Logger(KitchenService_1.name);
    constructor(prisma, ordersService) {
        this.prisma = prisma;
        this.ordersService = ordersService;
    }
    async getActiveTickets(tenantId, branchId) {
        const activeStatuses = [
            client_1.OrderStatus.CONFIRMED,
            client_1.OrderStatus.PREPARING,
            client_1.OrderStatus.READY,
        ];
        const orders = await this.prisma.order.findMany({
            where: {
                tenantId,
                branchId,
                status: { in: activeStatuses },
            },
            include: {
                items: {
                    select: {
                        menuItemId: true,
                        menuItemName: true,
                        quantity: true,
                        selectedOptions: true,
                        notes: true,
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
        const now = Date.now();
        return orders.map((order) => ({
            id: order.id,
            orderNumber: order.orderNumber,
            tenantId: order.tenantId,
            branchId: order.branchId,
            status: order.status,
            type: order.type,
            tableNumber: order.tableNumber,
            items: order.items,
            createdAt: order.createdAt,
            elapsedMinutes: Math.floor((now - new Date(order.createdAt).getTime()) / 60000),
        }));
    }
    async updateTicketStatus(tenantId, orderId, dto, changedByUserId) {
        this.logger.log(`Updating kitchen ticket ${orderId} status to ${dto.status} by user ${changedByUserId ?? 'system'}`);
        return this.ordersService.updateOrderStatus(tenantId, orderId, dto, changedByUserId);
    }
};
exports.KitchenService = KitchenService;
exports.KitchenService = KitchenService = KitchenService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        orders_service_1.OrdersService])
], KitchenService);
//# sourceMappingURL=kitchen.service.js.map
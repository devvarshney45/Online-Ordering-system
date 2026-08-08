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
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
let SubscriptionsService = class SubscriptionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSubscription(tenantId) {
        let sub = await this.prisma.tenantSubscription.findUnique({ where: { tenantId } });
        if (!sub) {
            const thirtyDays = new Date();
            thirtyDays.setDate(thirtyDays.getDate() + 30);
            sub = await this.prisma.tenantSubscription.create({
                data: {
                    tenantId,
                    planName: 'PRO',
                    status: 'ACTIVE',
                    pricePerMonth: 99.00,
                    currentPeriodEnd: thirtyDays,
                },
            });
        }
        return sub;
    }
    async updateSubscriptionPlan(tenantId, planName) {
        const price = planName === 'FREE' ? 0 : planName === 'PRO' ? 99 : 299;
        const maxBranches = planName === 'FREE' ? 1 : planName === 'PRO' ? 5 : 50;
        const maxOrders = planName === 'FREE' ? 500 : planName === 'PRO' ? 5000 : 50000;
        return this.prisma.tenantSubscription.upsert({
            where: { tenantId },
            update: {
                planName,
                pricePerMonth: price,
                maxBranches,
                maxOrdersPerMonth: maxOrders,
                status: 'ACTIVE',
            },
            create: {
                tenantId,
                planName,
                pricePerMonth: price,
                maxBranches,
                maxOrdersPerMonth: maxOrders,
                status: 'ACTIVE',
                currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            },
        });
    }
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map
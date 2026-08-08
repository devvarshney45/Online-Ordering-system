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
exports.CouponsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
let CouponsService = class CouponsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async validate(tenantId, code, subtotal) {
        const coupon = await this.prisma.coupon.findFirst({
            where: { tenantId, code: code.toUpperCase(), isActive: true },
        });
        if (!coupon) {
            throw new common_1.NotFoundException('Coupon not found');
        }
        const now = new Date();
        if (now < new Date(coupon.validFrom) || now > new Date(coupon.validUntil)) {
            throw new common_1.BadRequestException('Coupon is not valid at this time');
        }
        if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
            throw new common_1.BadRequestException(`Minimum order amount of ${coupon.minOrderAmount} required`);
        }
        if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
            throw new common_1.BadRequestException('Coupon usage limit exceeded');
        }
        let discountAmount = 0;
        if (coupon.discountType === 'PERCENTAGE') {
            discountAmount = (subtotal * Number(coupon.discountValue)) / 100;
        }
        else {
            discountAmount = Number(coupon.discountValue);
        }
        if (coupon.maxDiscountAmount && discountAmount > Number(coupon.maxDiscountAmount)) {
            discountAmount = Number(coupon.maxDiscountAmount);
        }
        discountAmount = Math.round(discountAmount * 100) / 100;
        return {
            code: coupon.code,
            discountType: coupon.discountType,
            discountValue: Number(coupon.discountValue),
            discountAmount,
            remainingUsage: coupon.usageLimit ? coupon.usageLimit - coupon.usageCount : null,
        };
    }
};
exports.CouponsService = CouponsService;
exports.CouponsService = CouponsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CouponsService);
//# sourceMappingURL=coupons.service.js.map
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
var CartRepository_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CartRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/prisma.service");
const redis_service_1 = require("../../common/redis.service");
const CART_TTL_SECONDS = 60 * 60 * 24;
const CART_KEY_PREFIX = 'cart:';
let CartRepository = CartRepository_1 = class CartRepository {
    prisma;
    redis;
    logger = new common_1.Logger(CartRepository_1.name);
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    cacheKey(tenantId, sessionId) {
        return `${CART_KEY_PREFIX}${tenantId}:${sessionId}`;
    }
    async findOrCreateSession(tenantId, sessionId, branchId, userId) {
        const cached = await this.getFromCache(tenantId, sessionId);
        if (cached)
            return cached;
        let session = await this.prisma.cartSession.findUnique({
            where: { tenantId_sessionId: { tenantId, sessionId } },
            include: { items: { include: { menuItem: true } } },
        });
        if (!session || session.expiresAt < new Date()) {
            if (session) {
                await this.prisma.cartSession.delete({ where: { id: session.id } });
            }
            session = await this.prisma.cartSession.create({
                data: {
                    tenantId,
                    sessionId,
                    branchId: branchId ?? null,
                    userId: userId ?? null,
                    expiresAt: new Date(Date.now() + CART_TTL_SECONDS * 1000),
                },
                include: { items: { include: { menuItem: true } } },
            });
        }
        await this.setCache(tenantId, sessionId, session);
        return session;
    }
    async getSession(tenantId, sessionId) {
        const cached = await this.getFromCache(tenantId, sessionId);
        if (cached)
            return cached;
        const session = await this.prisma.cartSession.findUnique({
            where: { tenantId_sessionId: { tenantId, sessionId } },
            include: { items: { include: { menuItem: true } } },
        });
        if (!session || session.expiresAt < new Date())
            return null;
        await this.setCache(tenantId, sessionId, session);
        return session;
    }
    async addItem(sessionId, menuItemId, quantity, unitPrice, selectedOptions, notes) {
        const session = await this.prisma.cartSession.findUnique({
            where: { id: sessionId },
        });
        if (!session)
            throw new Error('Cart session not found');
        const item = await this.prisma.cartItem.create({
            data: {
                cartSessionId: sessionId,
                menuItemId,
                quantity,
                unitPrice,
                selectedOptions: selectedOptions,
                notes: notes ?? null,
            },
        });
        await this.invalidateCache(session.tenantId, session.sessionId);
        return item;
    }
    async updateItem(cartItemId, tenantId, sessionId, quantity, selectedOptions, notes) {
        const updated = await this.prisma.cartItem.updateMany({
            where: {
                id: cartItemId,
                cartSession: { tenantId, sessionId },
            },
            data: {
                quantity,
                ...(selectedOptions !== undefined && { selectedOptions: selectedOptions }),
                ...(notes !== undefined && { notes }),
            },
        });
        if (updated.count === 0)
            return null;
        await this.invalidateCache(tenantId, sessionId);
        return this.prisma.cartItem.findUnique({ where: { id: cartItemId } });
    }
    async removeItem(cartItemId, tenantId, sessionId) {
        const deleted = await this.prisma.cartItem.deleteMany({
            where: {
                id: cartItemId,
                cartSession: { tenantId, sessionId },
            },
        });
        if (deleted.count > 0) {
            await this.invalidateCache(tenantId, sessionId);
            return true;
        }
        return false;
    }
    async clearCart(tenantId, sessionId) {
        const session = await this.prisma.cartSession.findUnique({
            where: { tenantId_sessionId: { tenantId, sessionId } },
        });
        if (!session)
            return;
        await this.prisma.cartItem.deleteMany({ where: { cartSessionId: session.id } });
        await this.invalidateCache(tenantId, sessionId);
    }
    async deleteSession(tenantId, sessionId) {
        await this.prisma.cartSession.deleteMany({
            where: { tenantId, sessionId },
        });
        await this.invalidateCache(tenantId, sessionId);
    }
    async getFromCache(tenantId, sessionId) {
        try {
            const client = this.redis.getClient();
            if (!client || client.status !== 'ready')
                return null;
            const raw = await client.get(this.cacheKey(tenantId, sessionId));
            if (!raw)
                return null;
            const data = JSON.parse(raw);
            data.expiresAt = new Date(data.expiresAt);
            data.createdAt = new Date(data.createdAt);
            data.updatedAt = new Date(data.updatedAt);
            return data;
        }
        catch (err) {
            this.logger.warn(`Cache read failed: ${err.message}`);
            return null;
        }
    }
    async setCache(tenantId, sessionId, data) {
        try {
            const client = this.redis.getClient();
            if (!client || client.status !== 'ready')
                return;
            await client.set(this.cacheKey(tenantId, sessionId), JSON.stringify(data), 'EX', CART_TTL_SECONDS);
        }
        catch (err) {
            this.logger.warn(`Cache write failed: ${err.message}`);
        }
    }
    async invalidateCache(tenantId, sessionId) {
        try {
            const client = this.redis.getClient();
            if (!client || client.status !== 'ready')
                return;
            await client.del(this.cacheKey(tenantId, sessionId));
        }
        catch (err) {
            this.logger.warn(`Cache invalidation failed: ${err.message}`);
        }
    }
};
exports.CartRepository = CartRepository;
exports.CartRepository = CartRepository = CartRepository_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], CartRepository);
//# sourceMappingURL=cart.repository.js.map
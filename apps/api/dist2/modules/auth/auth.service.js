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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const prisma_service_1 = require("../../common/prisma.service");
const tenant_cache_service_1 = require("../../common/tenant-cache.service");
const client_1 = require("@prisma/client");
let AuthService = class AuthService {
    prisma;
    jwtService;
    configService;
    tenantCache;
    constructor(prisma, jwtService, configService, tenantCache) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.configService = configService;
        this.tenantCache = tenantCache;
    }
    async register(dto) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { id: dto.tenantId },
        });
        if (!tenant) {
            throw new common_1.NotFoundException(`Tenant with ID '${dto.tenantId}' not found`);
        }
        const existingUser = await this.prisma.user.findUnique({
            where: {
                tenantId_email: {
                    tenantId: dto.tenantId,
                    email: dto.email.toLowerCase(),
                },
            },
        });
        if (existingUser) {
            throw new common_1.ConflictException('User with this email already exists for this tenant');
        }
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const userRole = dto.role || client_1.UserRole.CUSTOMER;
        const user = await this.prisma.user.create({
            data: {
                tenantId: dto.tenantId,
                email: dto.email.toLowerCase(),
                passwordHash,
                firstName: dto.firstName,
                lastName: dto.lastName,
                role: userRole,
                branchId: dto.branchId || null,
                status: client_1.RecordStatus.ACTIVE,
            },
        });
        if (userRole === client_1.UserRole.CUSTOMER) {
            await this.prisma.customerProfile.create({
                data: {
                    tenantId: dto.tenantId,
                    userId: user.id,
                    phone: dto.phone || null,
                },
            });
        }
        const tokens = await this.generateTokens({
            sub: user.id,
            tenantId: user.tenantId,
            email: user.email,
            role: user.role,
            branchId: user.branchId,
        });
        await this.storeRefreshToken(user.id, tokens.refreshToken);
        const { passwordHash: unusedPasswordHash, ...userWithoutPassword } = user;
        void unusedPasswordHash;
        return {
            user: userWithoutPassword,
            ...tokens,
        };
    }
    async login(dto) {
        const tenantId = await this.resolveTenantId(dto.tenantId);
        console.log('[auth.login] incoming', {
            tenantIdentifier: dto.tenantId,
            resolvedTenantId: tenantId,
            email: dto.email,
        });
        const user = tenantId
            ? await this.prisma.user.findUnique({
                where: {
                    tenantId_email: {
                        tenantId,
                        email: dto.email.toLowerCase(),
                    },
                },
            })
            : await this.prisma.user.findFirst({
                where: {
                    email: dto.email.toLowerCase(),
                },
            });
        if (!user || user.status !== client_1.RecordStatus.ACTIVE) {
            throw new common_1.UnauthorizedException('Invalid credentials or inactive account');
        }
        const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const tokens = await this.generateTokens({
            sub: user.id,
            tenantId: user.tenantId,
            email: user.email,
            role: user.role,
            branchId: user.branchId,
        });
        await this.storeRefreshToken(user.id, tokens.refreshToken);
        const { passwordHash: unusedPasswordHash, ...userWithoutPassword } = user;
        void unusedPasswordHash;
        return {
            user: userWithoutPassword,
            ...tokens,
        };
    }
    async resolveTenantId(tenantIdentifier) {
        if (!tenantIdentifier) {
            return null;
        }
        return this.tenantCache.resolveTenantId(tenantIdentifier);
    }
    async refreshToken(dto) {
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(dto.refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET', 'super_secret_jwt_refresh_key_32chars'),
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid or expired refresh token');
        }
        const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
        });
        if (!user || user.status !== client_1.RecordStatus.ACTIVE) {
            throw new common_1.ForbiddenException('User is inactive or no longer exists');
        }
        const storedTokens = await this.prisma.refreshToken.findMany({
            where: {
                userId: user.id,
                isRevoked: false,
                expiresAt: { gt: new Date() },
            },
        });
        const sha256 = crypto.createHash('sha256').update(dto.refreshToken).digest('hex');
        let validTokenId = null;
        for (const tokenRecord of storedTokens) {
            const isMatch = await bcrypt.compare(sha256, tokenRecord.tokenHash);
            if (isMatch) {
                validTokenId = tokenRecord.id;
                break;
            }
        }
        if (!validTokenId) {
            throw new common_1.UnauthorizedException('Refresh token is invalid or has been revoked');
        }
        await this.prisma.refreshToken.update({
            where: { id: validTokenId },
            data: { isRevoked: true },
        });
        const newTokens = await this.generateTokens({
            sub: user.id,
            tenantId: user.tenantId,
            email: user.email,
            role: user.role,
            branchId: user.branchId,
        });
        await this.storeRefreshToken(user.id, newTokens.refreshToken);
        return newTokens;
    }
    async logout(dto) {
        let payload = null;
        try {
            payload = await this.jwtService.verifyAsync(dto.refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET', 'super_secret_jwt_refresh_key_32chars'),
            });
        }
        catch {
        }
        const sha256 = crypto.createHash('sha256').update(dto.refreshToken).digest('hex');
        let revoked = false;
        if (payload?.sub) {
            const storedTokens = await this.prisma.refreshToken.findMany({
                where: { userId: payload.sub, isRevoked: false },
            });
            for (const tokenRecord of storedTokens) {
                const isMatch = await bcrypt.compare(sha256, tokenRecord.tokenHash);
                if (isMatch) {
                    await this.prisma.refreshToken.update({
                        where: { id: tokenRecord.id },
                        data: { isRevoked: true },
                    });
                    revoked = true;
                    break;
                }
            }
        }
        if (!revoked) {
            const activeTokens = await this.prisma.refreshToken.findMany({
                where: { isRevoked: false, expiresAt: { gt: new Date() } },
            });
            for (const tokenRecord of activeTokens) {
                const isMatch = await bcrypt.compare(sha256, tokenRecord.tokenHash);
                if (isMatch) {
                    await this.prisma.refreshToken.update({
                        where: { id: tokenRecord.id },
                        data: { isRevoked: true },
                    });
                    break;
                }
            }
        }
        return { message: 'Successfully logged out' };
    }
    async getMe(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                tenant: {
                    select: { id: true, name: true, slug: true, status: true },
                },
                branch: {
                    select: { id: true, name: true, code: true },
                },
                customerProfile: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User profile not found');
        }
        const { passwordHash: unusedPasswordHash, ...userWithoutPassword } = user;
        void unusedPasswordHash;
        return userWithoutPassword;
    }
    async generateTokens(payload) {
        const accessSecret = this.configService.get('JWT_ACCESS_SECRET', 'super_secret_jwt_access_key_32chars');
        const refreshSecret = this.configService.get('JWT_REFRESH_SECRET', 'super_secret_jwt_refresh_key_32chars');
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync({ ...payload, jti: crypto.randomUUID() }, {
                secret: accessSecret,
                expiresIn: '15m',
            }),
            this.jwtService.signAsync({ ...payload, jti: crypto.randomUUID() }, {
                secret: refreshSecret,
                expiresIn: '7d',
            }),
        ]);
        return { accessToken, refreshToken };
    }
    async storeRefreshToken(userId, refreshToken, deviceInfo, ipAddress) {
        const sha256 = crypto.createHash('sha256').update(refreshToken).digest('hex');
        const tokenHash = await bcrypt.hash(sha256, 10);
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await this.prisma.refreshToken.create({
            data: {
                userId,
                tokenHash,
                expiresAt,
                isRevoked: false,
                deviceInfo: deviceInfo || 'Unknown Device',
                ipAddress: ipAddress || '127.0.0.1',
            },
        });
    }
    async requestOtp(dto) {
        const resolvedTenantId = await this.tenantCache.resolveTenantId(dto.tenantId);
        if (!resolvedTenantId) {
            throw new common_1.NotFoundException(`Tenant '${dto.tenantId}' not found`);
        }
        const emailClean = dto.email.toLowerCase();
        let user = await this.prisma.user.findUnique({
            where: { tenantId_email: { tenantId: resolvedTenantId, email: emailClean } },
        });
        if (!user) {
            user = await this.prisma.user.create({
                data: {
                    tenantId: resolvedTenantId,
                    email: emailClean,
                    passwordHash: await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10),
                    firstName: emailClean.split('@')[0],
                    lastName: 'User',
                    role: client_1.UserRole.CUSTOMER,
                },
            });
            await this.prisma.customerProfile.create({
                data: { tenantId: resolvedTenantId, userId: user.id },
            });
        }
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await this.prisma.user.update({
            where: { id: user.id },
            data: { otpCode, otpExpiresAt },
        });
        return { message: 'OTP generated and sent successfully', email: emailClean, expiresAt: otpExpiresAt };
    }
    async verifyOtp(dto, deviceInfo, ipAddress) {
        const resolvedTenantId = await this.tenantCache.resolveTenantId(dto.tenantId);
        if (!resolvedTenantId) {
            throw new common_1.NotFoundException(`Tenant '${dto.tenantId}' not found`);
        }
        const user = await this.prisma.user.findUnique({
            where: { tenantId_email: { tenantId: resolvedTenantId, email: dto.email.toLowerCase() } },
        });
        if (!user || !user.otpCode || !user.otpExpiresAt) {
            throw new common_1.UnauthorizedException('Invalid or expired OTP request');
        }
        if (user.otpExpiresAt.getTime() < Date.now() || user.otpCode !== dto.code) {
            throw new common_1.UnauthorizedException('Invalid or expired OTP code');
        }
        await this.prisma.user.update({
            where: { id: user.id },
            data: { otpCode: null, otpExpiresAt: null },
        });
        const tokens = await this.generateTokens({
            sub: user.id,
            email: user.email,
            tenantId: user.tenantId,
            branchId: user.branchId ?? undefined,
            role: user.role,
        });
        await this.storeRefreshToken(user.id, tokens.refreshToken, deviceInfo, ipAddress);
        return {
            user: {
                id: user.id,
                tenantId: user.tenantId,
                branchId: user.branchId,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
            ...tokens,
        };
    }
    async oauthLogin(dto, deviceInfo, ipAddress) {
        const resolvedTenantId = await this.tenantCache.resolveTenantId(dto.tenantId);
        if (!resolvedTenantId) {
            throw new common_1.NotFoundException(`Tenant '${dto.tenantId}' not found`);
        }
        const emailClean = dto.email.toLowerCase();
        let user = await this.prisma.user.findUnique({
            where: { tenantId_email: { tenantId: resolvedTenantId, email: emailClean } },
        });
        if (!user) {
            user = await this.prisma.user.create({
                data: {
                    tenantId: resolvedTenantId,
                    email: emailClean,
                    passwordHash: await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10),
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    role: client_1.UserRole.CUSTOMER,
                    oauthProvider: dto.provider,
                    oauthId: dto.providerId,
                },
            });
            await this.prisma.customerProfile.create({
                data: { tenantId: resolvedTenantId, userId: user.id },
            });
        }
        else {
            user = await this.prisma.user.update({
                where: { id: user.id },
                data: { oauthProvider: dto.provider, oauthId: dto.providerId },
            });
        }
        const tokens = await this.generateTokens({
            sub: user.id,
            email: user.email,
            tenantId: user.tenantId,
            branchId: user.branchId ?? undefined,
            role: user.role,
        });
        await this.storeRefreshToken(user.id, tokens.refreshToken, deviceInfo, ipAddress);
        return {
            user: {
                id: user.id,
                tenantId: user.tenantId,
                branchId: user.branchId,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
            ...tokens,
        };
    }
    async getUserSessions(userId) {
        return this.prisma.refreshToken.findMany({
            where: { userId, isRevoked: false },
            select: {
                id: true,
                deviceInfo: true,
                ipAddress: true,
                lastActiveAt: true,
                createdAt: true,
                expiresAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async revokeUserSession(userId, sessionId) {
        const session = await this.prisma.refreshToken.findFirst({
            where: { id: sessionId, userId },
        });
        if (!session) {
            throw new common_1.NotFoundException(`Session '${sessionId}' not found`);
        }
        await this.prisma.refreshToken.update({
            where: { id: sessionId },
            data: { isRevoked: true },
        });
        return { message: 'Session revoked successfully', sessionId };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService,
        tenant_cache_service_1.TenantCacheService])
], AuthService);
//# sourceMappingURL=auth.service.js.map
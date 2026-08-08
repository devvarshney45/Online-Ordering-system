"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const common_1 = require("@nestjs/common");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const auth_service_1 = require("./auth.service");
const prisma_service_1 = require("../../common/prisma.service");
const tenant_cache_service_1 = require("../../common/tenant-cache.service");
const client_1 = require("@prisma/client");
describe('AuthService', () => {
    let authService;
    let prismaService;
    let jwtService;
    const mockTenantId = 'tenant-uuid-123';
    const mockUserId = 'user-uuid-456';
    const mockEmail = 'test@example.com';
    const mockPassword = 'Password123!';
    beforeEach(async () => {
        const mockPrisma = {
            tenant: {
                findUnique: jest.fn(),
            },
            user: {
                findUnique: jest.fn(),
                findFirst: jest.fn(),
                create: jest.fn(),
            },
            customerProfile: {
                create: jest.fn(),
            },
            refreshToken: {
                create: jest.fn(),
                findMany: jest.fn(),
                update: jest.fn(),
            },
        };
        const mockJwt = {
            signAsync: jest.fn(),
            verifyAsync: jest.fn(),
        };
        const mockConfig = {
            get: jest.fn((key, defaultValue) => defaultValue),
        };
        const mockTenantCache = {
            resolveTenantId: jest.fn().mockImplementation((id) => Promise.resolve(id)),
            getTenantSlug: jest.fn().mockResolvedValue('demo-gourmet'),
            setTenantSlug: jest.fn().mockResolvedValue(undefined),
        };
        const module = await testing_1.Test.createTestingModule({
            providers: [
                auth_service_1.AuthService,
                { provide: prisma_service_1.PrismaService, useValue: mockPrisma },
                { provide: jwt_1.JwtService, useValue: mockJwt },
                { provide: config_1.ConfigService, useValue: mockConfig },
                { provide: tenant_cache_service_1.TenantCacheService, useValue: mockTenantCache },
            ],
        }).compile();
        authService = module.get(auth_service_1.AuthService);
        prismaService = module.get(prisma_service_1.PrismaService);
        jwtService = module.get(jwt_1.JwtService);
    });
    describe('register', () => {
        it('should successfully register a new customer user and create a profile', async () => {
            prismaService.tenant.findUnique.mockResolvedValue({
                id: mockTenantId,
                name: 'Test Tenant',
            });
            prismaService.user.findUnique.mockResolvedValue(null);
            prismaService.user.create.mockResolvedValue({
                id: mockUserId,
                tenantId: mockTenantId,
                email: mockEmail,
                passwordHash: 'hashed_password',
                firstName: 'John',
                lastName: 'Doe',
                role: client_1.UserRole.CUSTOMER,
                branchId: null,
                status: client_1.RecordStatus.ACTIVE,
            });
            jwtService.signAsync
                .mockResolvedValueOnce('mock_access_token')
                .mockResolvedValueOnce('mock_refresh_token');
            const result = await authService.register({
                tenantId: mockTenantId,
                email: mockEmail,
                password: mockPassword,
                firstName: 'John',
                lastName: 'Doe',
                role: client_1.UserRole.CUSTOMER,
            });
            expect(prismaService.tenant.findUnique).toHaveBeenCalledWith({
                where: { id: mockTenantId },
            });
            expect(prismaService.user.findUnique).toHaveBeenCalledWith({
                where: { tenantId_email: { tenantId: mockTenantId, email: mockEmail } },
            });
            expect(prismaService.customerProfile.create).toHaveBeenCalledWith({
                data: { tenantId: mockTenantId, userId: mockUserId, phone: null },
            });
            expect(result.accessToken).toBe('mock_access_token');
            expect(result.refreshToken).toBe('mock_refresh_token');
            expect(result.user.email).toBe(mockEmail);
        });
        it('should throw NotFoundException if tenant does not exist', async () => {
            prismaService.tenant.findUnique.mockResolvedValue(null);
            await expect(authService.register({
                tenantId: 'invalid-tenant',
                email: mockEmail,
                password: mockPassword,
                firstName: 'John',
                lastName: 'Doe',
            })).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw ConflictException if email is already registered for tenant', async () => {
            prismaService.tenant.findUnique.mockResolvedValue({ id: mockTenantId });
            prismaService.user.findUnique.mockResolvedValue({ id: mockUserId });
            await expect(authService.register({
                tenantId: mockTenantId,
                email: mockEmail,
                password: mockPassword,
                firstName: 'John',
                lastName: 'Doe',
            })).rejects.toThrow(common_1.ConflictException);
        });
    });
    describe('login', () => {
        it('should authenticate valid credentials and return JWT tokens', async () => {
            const hashedPassword = await bcrypt.hash(mockPassword, 10);
            prismaService.user.findUnique.mockResolvedValue({
                id: mockUserId,
                tenantId: mockTenantId,
                email: mockEmail,
                passwordHash: hashedPassword,
                role: client_1.UserRole.CUSTOMER,
                status: client_1.RecordStatus.ACTIVE,
            });
            jwtService.signAsync
                .mockResolvedValueOnce('access_token_123')
                .mockResolvedValueOnce('refresh_token_123');
            const result = await authService.login({
                tenantId: mockTenantId,
                email: mockEmail,
                password: mockPassword,
            });
            expect(prismaService.user.findUnique).toHaveBeenCalledWith({
                where: { tenantId_email: { tenantId: mockTenantId, email: mockEmail } },
            });
            expect(result.accessToken).toBe('access_token_123');
            expect(result.refreshToken).toBe('refresh_token_123');
        });
        it('should resolve a tenant slug and authenticate valid credentials', async () => {
            const hashedPassword = await bcrypt.hash(mockPassword, 10);
            prismaService.user.findUnique.mockResolvedValue({
                id: mockUserId,
                tenantId: mockTenantId,
                email: mockEmail,
                passwordHash: hashedPassword,
                role: client_1.UserRole.CUSTOMER,
                status: client_1.RecordStatus.ACTIVE,
            });
            jwtService.signAsync
                .mockResolvedValueOnce('access_token_123')
                .mockResolvedValueOnce('refresh_token_123');
            const result = await authService.login({
                tenantId: 'demo-gourmet',
                email: mockEmail,
                password: mockPassword,
            });
            expect(prismaService.user.findUnique).toHaveBeenCalled();
            expect(result.accessToken).toBe('access_token_123');
            expect(result.refreshToken).toBe('refresh_token_123');
        });
        it('should throw UnauthorizedException on invalid password', async () => {
            const hashedPassword = await bcrypt.hash('CorrectPassword', 10);
            prismaService.user.findUnique.mockResolvedValue({
                id: mockUserId,
                tenantId: mockTenantId,
                email: mockEmail,
                passwordHash: hashedPassword,
                status: client_1.RecordStatus.ACTIVE,
            });
            await expect(authService.login({
                tenantId: mockTenantId,
                email: mockEmail,
                password: 'WrongPassword',
            })).rejects.toThrow(common_1.UnauthorizedException);
        });
    });
    describe('refreshToken rotation', () => {
        it('should rotate refresh token and revoke the previous token', async () => {
            const oldRefreshToken = 'old_refresh_token';
            const sha256 = crypto.createHash('sha256').update(oldRefreshToken).digest('hex');
            const tokenHash = await bcrypt.hash(sha256, 10);
            jwtService.verifyAsync.mockResolvedValue({
                sub: mockUserId,
                tenantId: mockTenantId,
                email: mockEmail,
                role: client_1.UserRole.CUSTOMER,
            });
            prismaService.user.findUnique.mockResolvedValue({
                id: mockUserId,
                tenantId: mockTenantId,
                email: mockEmail,
                role: client_1.UserRole.CUSTOMER,
                status: client_1.RecordStatus.ACTIVE,
            });
            prismaService.refreshToken.findMany.mockResolvedValue([
                {
                    id: 'token-record-1',
                    userId: mockUserId,
                    tokenHash,
                    isRevoked: false,
                    expiresAt: new Date(Date.now() + 100000),
                },
            ]);
            jwtService.signAsync
                .mockResolvedValueOnce('new_access_token')
                .mockResolvedValueOnce('new_refresh_token');
            const result = await authService.refreshToken({ refreshToken: oldRefreshToken });
            expect(prismaService.refreshToken.update).toHaveBeenCalledWith({
                where: { id: 'token-record-1' },
                data: { isRevoked: true },
            });
            expect(result.accessToken).toBe('new_access_token');
            expect(result.refreshToken).toBe('new_refresh_token');
        });
    });
});
//# sourceMappingURL=auth.service.spec.js.map
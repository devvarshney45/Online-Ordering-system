import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { AuthService } from './auth.service';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';
import { UserRole, RecordStatus } from '@prisma/client';

describe('AuthService', () => {
  let authService: AuthService;
  let prismaService: jest.Mocked<PrismaService>;
  let jwtService: jest.Mocked<JwtService>;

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
      get: jest.fn((key: string, defaultValue: string) => defaultValue),
    };

    const mockTenantCache = {
      resolveTenantId: jest.fn().mockImplementation((id: string) => Promise.resolve(id)),
      getTenantSlug: jest.fn().mockResolvedValue('demo-gourmet'),
      setTenantSlug: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
        { provide: ConfigService, useValue: mockConfig },
        { provide: TenantCacheService, useValue: mockTenantCache },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    prismaService = module.get(PrismaService);
    jwtService = module.get(JwtService);
  });

  describe('register', () => {
    it('should successfully register a new customer user and create a profile', async () => {
      (prismaService.tenant.findUnique as jest.Mock).mockResolvedValue({
        id: mockTenantId,
        name: 'Test Tenant',
      });
      (prismaService.user.findUnique as jest.Mock).mockResolvedValue(null);
      (prismaService.user.create as jest.Mock).mockResolvedValue({
        id: mockUserId,
        tenantId: mockTenantId,
        email: mockEmail,
        passwordHash: 'hashed_password',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CUSTOMER,
        branchId: null,
        status: RecordStatus.ACTIVE,
      });
      (jwtService.signAsync as jest.Mock)
        .mockResolvedValueOnce('mock_access_token')
        .mockResolvedValueOnce('mock_refresh_token');

      const result = await authService.register({
        tenantId: mockTenantId,
        email: mockEmail,
        password: mockPassword,
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CUSTOMER,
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
      (prismaService.tenant.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        authService.register({
          tenantId: 'invalid-tenant',
          email: mockEmail,
          password: mockPassword,
          firstName: 'John',
          lastName: 'Doe',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if email is already registered for tenant', async () => {
      (prismaService.tenant.findUnique as jest.Mock).mockResolvedValue({ id: mockTenantId });
      (prismaService.user.findUnique as jest.Mock).mockResolvedValue({ id: mockUserId });

      await expect(
        authService.register({
          tenantId: mockTenantId,
          email: mockEmail,
          password: mockPassword,
          firstName: 'John',
          lastName: 'Doe',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should authenticate valid credentials and return JWT tokens', async () => {
      const hashedPassword = await bcrypt.hash(mockPassword, 10);
      (prismaService.tenant.findUnique as jest.Mock).mockResolvedValue({ id: mockTenantId });
      (prismaService.user.findUnique as jest.Mock).mockResolvedValue({
        id: mockUserId,
        tenantId: mockTenantId,
        email: mockEmail,
        passwordHash: hashedPassword,
        role: UserRole.CUSTOMER,
        status: RecordStatus.ACTIVE,
      });
      (jwtService.signAsync as jest.Mock)
        .mockResolvedValueOnce('access_token_123')
        .mockResolvedValueOnce('refresh_token_123');

      const result = await authService.login({
        tenantId: mockTenantId,
        email: mockEmail,
        password: mockPassword,
      });

      expect(prismaService.tenant.findUnique).toHaveBeenCalledWith({
        where: { id: mockTenantId },
      });
      expect(prismaService.user.findUnique).toHaveBeenCalledWith({
        where: { tenantId_email: { tenantId: mockTenantId, email: mockEmail } },
      });
      expect(result.accessToken).toBe('access_token_123');
      expect(result.refreshToken).toBe('refresh_token_123');
    });

    it('should resolve a tenant slug and authenticate valid credentials', async () => {
      const hashedPassword = await bcrypt.hash(mockPassword, 10);
      (prismaService.tenant.findUnique as jest.Mock)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: mockTenantId });
      (prismaService.user.findUnique as jest.Mock).mockResolvedValue({
        id: mockUserId,
        tenantId: mockTenantId,
        email: mockEmail,
        passwordHash: hashedPassword,
        role: UserRole.CUSTOMER,
        status: RecordStatus.ACTIVE,
      });
      (jwtService.signAsync as jest.Mock)
        .mockResolvedValueOnce('access_token_123')
        .mockResolvedValueOnce('refresh_token_123');

      const result = await authService.login({
        tenantId: 'demo-gourmet',
        email: mockEmail,
        password: mockPassword,
      });

      expect(prismaService.tenant.findUnique).toHaveBeenNthCalledWith(1, {
        where: { id: 'demo-gourmet' },
      });
      expect(prismaService.tenant.findUnique).toHaveBeenNthCalledWith(2, {
        where: { slug: 'demo-gourmet' },
      });
      expect(prismaService.user.findUnique).toHaveBeenCalledWith({
        where: { tenantId_email: { tenantId: mockTenantId, email: mockEmail } },
      });
      expect(result.accessToken).toBe('access_token_123');
      expect(result.refreshToken).toBe('refresh_token_123');
    });

    it('should throw UnauthorizedException on invalid password', async () => {
      const hashedPassword = await bcrypt.hash('CorrectPassword', 10);
      (prismaService.user.findUnique as jest.Mock).mockResolvedValue({
        id: mockUserId,
        tenantId: mockTenantId,
        email: mockEmail,
        passwordHash: hashedPassword,
        status: RecordStatus.ACTIVE,
      });

      await expect(
        authService.login({
          tenantId: mockTenantId,
          email: mockEmail,
          password: 'WrongPassword',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refreshToken rotation', () => {
    it('should rotate refresh token and revoke the previous token', async () => {
      const oldRefreshToken = 'old_refresh_token';
      const sha256 = crypto.createHash('sha256').update(oldRefreshToken).digest('hex');
      const tokenHash = await bcrypt.hash(sha256, 10);

      (jwtService.verifyAsync as jest.Mock).mockResolvedValue({
        sub: mockUserId,
        tenantId: mockTenantId,
        email: mockEmail,
        role: UserRole.CUSTOMER,
      });

      (prismaService.user.findUnique as jest.Mock).mockResolvedValue({
        id: mockUserId,
        tenantId: mockTenantId,
        email: mockEmail,
        role: UserRole.CUSTOMER,
        status: RecordStatus.ACTIVE,
      });

      (prismaService.refreshToken.findMany as jest.Mock).mockResolvedValue([
        {
          id: 'token-record-1',
          userId: mockUserId,
          tokenHash,
          isRevoked: false,
          expiresAt: new Date(Date.now() + 100000),
        },
      ]);

      (jwtService.signAsync as jest.Mock)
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

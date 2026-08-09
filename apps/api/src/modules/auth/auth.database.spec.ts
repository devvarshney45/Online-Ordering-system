import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';
import { EmailService } from '../notifications/email.service';
import { UserRole } from '@prisma/client';

jest.setTimeout(30000);

describe('AuthService Real Database Integration', () => {
  let authService: AuthService;
  let prismaService: PrismaService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), JwtModule.register({})],
      providers: [
        AuthService,
        PrismaService,
        TenantCacheService,
        { provide: EmailService, useValue: {} },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    if (prismaService) {
      await prismaService.$disconnect();
    }
  });

  it('1. should login seeded admin (admin@demogourmet.com) with valid password', async () => {
    const res = await authService.login({
      email: 'admin@demogourmet.com',
      password: 'Password123!',
    });

    expect(res).toHaveProperty('accessToken');
    expect(res).toHaveProperty('refreshToken');
    expect(res.user.email).toBe('admin@demogourmet.com');
    expect(res.user.role).toBe(UserRole.TENANT_ADMIN);
  });

  it('2. should reject wrong password for admin@demogourmet.com', async () => {
    await expect(
      authService.login({
        email: 'admin@demogourmet.com',
        password: 'WrongPassword!',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('3. should fetch profile via getMe using user ID', async () => {
    const loginRes = await authService.login({
      email: 'admin@demogourmet.com',
      password: 'Password123!',
    });

    const me = await authService.getMe(loginRes.user.id);
    expect(me.email).toBe('admin@demogourmet.com');
    expect(me.tenant.slug).toBe('demo-gourmet');
  });

  it('4. should refresh token and rotate refresh token hash in database', async () => {
    const loginRes = await authService.login({
      email: 'admin@demogourmet.com',
      password: 'Password123!',
    });

    const refreshed = await authService.refreshToken({
      refreshToken: loginRes.refreshToken,
    });

    expect(refreshed).toHaveProperty('accessToken');
    expect(refreshed).toHaveProperty('refreshToken');
    expect(refreshed.refreshToken).not.toBe(loginRes.refreshToken);
  });

  it('5. should revoke refresh token on logout and prevent further refreshes', async () => {
    const loginRes = await authService.login({
      email: 'admin@demogourmet.com',
      password: 'Password123!',
    });

    await authService.logout({ refreshToken: loginRes.refreshToken });

    await expect(authService.refreshToken({ refreshToken: loginRes.refreshToken })).rejects.toThrow(
      UnauthorizedException,
    );
  }, 15000);

  it('6. should authenticate seeded manager (manager@demogourmet.com) with BRANCH_MANAGER role', async () => {
    const res = await authService.login({
      email: 'manager@demogourmet.com',
      password: 'Password123!',
    });

    expect(res.user.role).toBe(UserRole.BRANCH_MANAGER);
    expect(res.user.branchId).toBeDefined();
  });

  it('7. should authenticate seeded kitchen staff (kitchen@demogourmet.com) with KITCHEN_STAFF role', async () => {
    const res = await authService.login({
      email: 'kitchen@demogourmet.com',
      password: 'Password123!',
    });

    expect(res.user.role).toBe(UserRole.KITCHEN_STAFF);
  });

  it('8. should authenticate seeded delivery driver (driver@demogourmet.com) with DELIVERY_DRIVER role', async () => {
    const res = await authService.login({
      email: 'driver@demogourmet.com',
      password: 'Password123!',
    });

    expect(res.user.role).toBe(UserRole.DELIVERY_DRIVER);
  });

  it('9. should authenticate seeded customer (customer@demogourmet.com) with CUSTOMER role', async () => {
    const res = await authService.login({
      email: 'customer@demogourmet.com',
      password: 'Password123!',
    });

    expect(res.user.role).toBe(UserRole.CUSTOMER);
  });
});

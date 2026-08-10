import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';
import {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  LogoutDto,
  RequestOtpDto,
  VerifyOtpDto,
} from './dto/auth.dto';
import { UserRole, RecordStatus } from '@prisma/client';
import { JwtPayload } from '../../common/decorators/current-user.decorator';
import { EmailService } from '../notifications/email.service';

@Injectable()
export class AuthService {
  private readonly otpRateLimitStore = new Map<
    string,
    { lastRequestedAt: number; attempts: number }
  >();
  private readonly OTP_COOLDOWN_MS = 60 * 1000;
  private readonly OTP_MAX_ATTEMPTS = 5;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly tenantCache: TenantCacheService,
    private readonly emailService: EmailService,
  ) {}

  async register(dto: RegisterDto) {
    const tenantId = await this.resolveTenantId(dto.tenantId);

    if (!tenantId) {
      throw new NotFoundException(`Tenant with ID '${dto.tenantId}' not found`);
    }

    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant with ID '${dto.tenantId}' not found`);
    }

    const existingUser = await this.prisma.user.findUnique({
      where: {
        tenantId_email: {
          tenantId,
          email: dto.email.toLowerCase(),
        },
      },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists for this tenant');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const userRole = dto.role || UserRole.CUSTOMER;

    const user = await this.prisma.user.create({
      data: {
        tenantId,
        email: dto.email.toLowerCase(),
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: userRole,
        branchId: dto.branchId || null,
        status: RecordStatus.ACTIVE,
      },
    });

    if (userRole === UserRole.CUSTOMER) {
      await this.prisma.customerProfile.create({
        data: {
          tenantId,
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

  async login(dto: LoginDto) {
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

    if (!user || user.status !== RecordStatus.ACTIVE) {
      throw new UnauthorizedException('Invalid credentials or inactive account');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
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

  private async resolveTenantId(tenantIdentifier?: string): Promise<string | null> {
    if (!tenantIdentifier) {
      return null;
    }
    return this.tenantCache.resolveTenantId(tenantIdentifier);
  }

  async refreshToken(dto: RefreshTokenDto) {
    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(dto.refreshToken, {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
          'super_secret_jwt_refresh_key_32chars',
        ),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || user.status !== RecordStatus.ACTIVE) {
      throw new ForbiddenException('User is inactive or no longer exists');
    }

    // Find token record
    const storedTokens = await this.prisma.refreshToken.findMany({
      where: {
        userId: user.id,
        isRevoked: false,
        expiresAt: { gt: new Date() },
      },
    });

    const sha256 = crypto.createHash('sha256').update(dto.refreshToken).digest('hex');
    let validTokenId: string | null = null;
    for (const tokenRecord of storedTokens) {
      const isMatch = await bcrypt.compare(sha256, tokenRecord.tokenHash);
      if (isMatch) {
        validTokenId = tokenRecord.id;
        break;
      }
    }

    if (!validTokenId) {
      throw new UnauthorizedException('Refresh token is invalid or has been revoked');
    }

    // Refresh Token Rotation: Revoke old refresh token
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

  async logout(dto: LogoutDto) {
    let payload: JwtPayload | null = null;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(dto.refreshToken, {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
          'super_secret_jwt_refresh_key_32chars',
        ),
      });
    } catch {
      // JWT verify failed, proceed with fallback database search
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

  async getMe(userId: string) {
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
      throw new NotFoundException('User profile not found');
    }

    const { passwordHash: unusedPasswordHash, ...userWithoutPassword } = user;
    void unusedPasswordHash;
    return userWithoutPassword;
  }

  private async generateTokens(payload: JwtPayload) {
    const accessSecret = this.configService.get<string>(
      'JWT_ACCESS_SECRET',
      'super_secret_jwt_access_key_32chars',
    );
    const refreshSecret = this.configService.get<string>(
      'JWT_REFRESH_SECRET',
      'super_secret_jwt_refresh_key_32chars',
    );

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { ...payload, jti: crypto.randomUUID() },
        {
          secret: accessSecret,
          expiresIn: '15m',
        },
      ),
      this.jwtService.signAsync(
        { ...payload, jti: crypto.randomUUID() },
        {
          secret: refreshSecret,
          expiresIn: '7d',
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  private async storeRefreshToken(
    userId: string,
    refreshToken: string,
    deviceInfo?: string,
    ipAddress?: string,
  ) {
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

  async requestOtp(dto: RequestOtpDto) {
    const resolvedTenantId = await this.tenantCache.resolveTenantId(dto.tenantId);
    if (!resolvedTenantId) {
      throw new NotFoundException(`Tenant '${dto.tenantId}' not found`);
    }

    const emailClean = dto.email.toLowerCase();
    const now = Date.now();
    const rateInfo = this.otpRateLimitStore.get(emailClean);
    if (rateInfo) {
      if (now - rateInfo.lastRequestedAt < this.OTP_COOLDOWN_MS) {
        throw new BadRequestException('Please wait before requesting another OTP');
      }
      if (rateInfo.attempts >= this.OTP_MAX_ATTEMPTS) {
        throw new BadRequestException('Too many OTP requests. Try again later');
      }
    }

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
          role: UserRole.CUSTOMER,
        },
      });
      await this.prisma.customerProfile.create({
        data: { tenantId: resolvedTenantId, userId: user.id },
      });
    }

    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { otpCode, otpExpiresAt },
    });

    this.otpRateLimitStore.set(emailClean, {
      lastRequestedAt: now,
      attempts: rateInfo ? rateInfo.attempts + 1 : 1,
    });

    await this.emailService.send(
      user.email,
      `Your OTP for ${resolvedTenantId}`,
      `<p>Your login code is <strong>${otpCode}</strong>. It expires in 10 minutes.</p>`,
      `Your login code is ${otpCode}. It expires in 10 minutes.`,
    );

    return {
      message: 'OTP generated and sent successfully',
      email: emailClean,
      expiresAt: otpExpiresAt,
      devOtpCode: otpCode,
    };
  }

  async verifyOtp(dto: VerifyOtpDto, deviceInfo?: string, ipAddress?: string) {
    const resolvedTenantId = await this.tenantCache.resolveTenantId(dto.tenantId);
    if (!resolvedTenantId) {
      throw new NotFoundException(`Tenant '${dto.tenantId}' not found`);
    }

    const user = await this.prisma.user.findUnique({
      where: { tenantId_email: { tenantId: resolvedTenantId, email: dto.email.toLowerCase() } },
    });

    if (!user || !user.otpCode || !user.otpExpiresAt) {
      throw new UnauthorizedException('Invalid or expired OTP request');
    }

    if (user.otpExpiresAt.getTime() < Date.now() || user.otpCode !== dto.code) {
      throw new UnauthorizedException('Invalid or expired OTP code');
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

  async oauthLogin(
    dto: {
      tenantId: string;
      provider: string;
      providerId: string;
      email: string;
      firstName: string;
      lastName: string;
    },
    deviceInfo?: string,
    ipAddress?: string,
  ) {
    const resolvedTenantId = await this.tenantCache.resolveTenantId(dto.tenantId);
    if (!resolvedTenantId) {
      throw new NotFoundException(`Tenant '${dto.tenantId}' not found`);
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
          role: UserRole.CUSTOMER,
          oauthProvider: dto.provider,
          oauthId: dto.providerId,
        },
      });
      await this.prisma.customerProfile.create({
        data: { tenantId: resolvedTenantId, userId: user.id },
      });
    } else {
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

  async getUserSessions(userId: string) {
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

  async revokeUserSession(userId: string, sessionId: string) {
    const session = await this.prisma.refreshToken.findFirst({
      where: { id: sessionId, userId },
    });

    if (!session) {
      throw new NotFoundException(`Session '${sessionId}' not found`);
    }

    await this.prisma.refreshToken.update({
      where: { id: sessionId },
      data: { isRevoked: true },
    });

    return { message: 'Session revoked successfully', sessionId };
  }
}

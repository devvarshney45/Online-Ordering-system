import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../../common/prisma.service';
import { RegisterDto, LoginDto, RefreshTokenDto, LogoutDto } from './dto/auth.dto';
import { UserRole, RecordStatus } from '@prisma/client';
import { JwtPayload } from '../../common/decorators/current-user.decorator';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: dto.tenantId },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant with ID '${dto.tenantId}' not found`);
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
      throw new ConflictException('User with this email already exists for this tenant');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const userRole = dto.role || UserRole.CUSTOMER;

    const user = await this.prisma.user.create({
      data: {
        tenantId: dto.tenantId,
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

    const tenantById = await this.prisma.tenant.findUnique({
      where: { id: tenantIdentifier },
    });

    if (tenantById) {
      return tenantById.id;
    }

    const tenantBySlug = await this.prisma.tenant.findUnique({
      where: { slug: tenantIdentifier },
    });

    return tenantBySlug?.id ?? null;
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

  private async storeRefreshToken(userId: string, refreshToken: string) {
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
      },
    });
  }
}

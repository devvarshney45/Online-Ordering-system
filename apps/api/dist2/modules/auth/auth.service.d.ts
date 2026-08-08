import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';
import { RegisterDto, LoginDto, RefreshTokenDto, LogoutDto } from './dto/auth.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    private readonly configService;
    private readonly tenantCache;
    constructor(prisma: PrismaService, jwtService: JwtService, configService: ConfigService, tenantCache: TenantCacheService);
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            status: import(".prisma/client").$Enums.RecordStatus;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import(".prisma/client").$Enums.UserRole;
            branchId: string | null;
            otpCode: string | null;
            otpExpiresAt: Date | null;
            oauthProvider: string | null;
            oauthId: string | null;
        };
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            status: import(".prisma/client").$Enums.RecordStatus;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            tenantId: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import(".prisma/client").$Enums.UserRole;
            branchId: string | null;
            otpCode: string | null;
            otpExpiresAt: Date | null;
            oauthProvider: string | null;
            oauthId: string | null;
        };
    }>;
    private resolveTenantId;
    refreshToken(dto: RefreshTokenDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(dto: LogoutDto): Promise<{
        message: string;
    }>;
    getMe(userId: string): Promise<{
        tenant: {
            status: import(".prisma/client").$Enums.RecordStatus;
            id: string;
            slug: string;
            name: string;
        };
        branch: {
            code: string;
            id: string;
            name: string;
        } | null;
        customerProfile: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            phone: string | null;
            loyaltyPoints: number;
            userId: string;
        } | null;
        status: import(".prisma/client").$Enums.RecordStatus;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        tenantId: string;
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.UserRole;
        branchId: string | null;
        otpCode: string | null;
        otpExpiresAt: Date | null;
        oauthProvider: string | null;
        oauthId: string | null;
    }>;
    private generateTokens;
    private storeRefreshToken;
    requestOtp(dto: {
        tenantId: string;
        email: string;
    }): Promise<{
        message: string;
        email: string;
        expiresAt: Date;
    }>;
    verifyOtp(dto: {
        tenantId: string;
        email: string;
        code: string;
    }, deviceInfo?: string, ipAddress?: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            tenantId: string;
            branchId: string | null;
            email: string;
            firstName: string;
            lastName: string;
            role: import(".prisma/client").$Enums.UserRole;
        };
    }>;
    oauthLogin(dto: {
        tenantId: string;
        provider: string;
        providerId: string;
        email: string;
        firstName: string;
        lastName: string;
    }, deviceInfo?: string, ipAddress?: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            tenantId: string;
            branchId: string | null;
            email: string;
            firstName: string;
            lastName: string;
            role: import(".prisma/client").$Enums.UserRole;
        };
    }>;
    getUserSessions(userId: string): Promise<{
        id: string;
        createdAt: Date;
        expiresAt: Date;
        deviceInfo: string | null;
        ipAddress: string | null;
        lastActiveAt: Date;
    }[]>;
    revokeUserSession(userId: string, sessionId: string): Promise<{
        message: string;
        sessionId: string;
    }>;
}

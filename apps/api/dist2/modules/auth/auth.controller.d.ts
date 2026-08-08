import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, RefreshTokenDto, LogoutDto, RequestOtpDto, VerifyOtpDto, OAuthLoginDto } from './dto/auth.dto';
import { JwtPayload } from '../../common/decorators/current-user.decorator';
import { Request } from 'express';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    requestOtp(dto: RequestOtpDto): Promise<{
        message: string;
        email: string;
        expiresAt: Date;
    }>;
    verifyOtp(dto: VerifyOtpDto, req: Request): Promise<{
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
    oauthLogin(dto: OAuthLoginDto, req: Request): Promise<{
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
    refresh(dto: RefreshTokenDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(dto: LogoutDto): Promise<{
        message: string;
    }>;
    getSessions(user: JwtPayload): Promise<{
        id: string;
        createdAt: Date;
        expiresAt: Date;
        deviceInfo: string | null;
        ipAddress: string | null;
        lastActiveAt: Date;
    }[]>;
    revokeSession(user: JwtPayload, sessionId: string): Promise<{
        message: string;
        sessionId: string;
    }>;
    getMe(user: JwtPayload): Promise<{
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
}

import { UserRole } from '@prisma/client';
export declare class RegisterDto {
    tenantId: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: UserRole;
    phone?: string;
    branchId?: string;
}
export declare class LoginDto {
    tenantId?: string;
    email: string;
    password: string;
}
export declare class RefreshTokenDto {
    refreshToken: string;
}
export declare class LogoutDto {
    refreshToken: string;
}
export declare class RequestOtpDto {
    tenantId: string;
    email: string;
}
export declare class VerifyOtpDto {
    tenantId: string;
    email: string;
    code: string;
}
export declare class OAuthLoginDto {
    tenantId: string;
    provider: string;
    providerId: string;
    email: string;
    firstName: string;
    lastName: string;
}
export declare class RevokeSessionDto {
    sessionId: string;
}

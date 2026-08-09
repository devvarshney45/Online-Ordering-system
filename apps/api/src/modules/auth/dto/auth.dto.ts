import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({ example: 'b0e45c47-7b25-4c07-88ab-d7e127df9691', description: 'Tenant UUID' })
  @IsString()
  @IsNotEmpty()
  tenantId!: string;

  @ApiProperty({ example: 'customer@example.com', description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ example: 'SecurePassword123!', description: 'Password (min 6 chars)' })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({ example: 'John', description: 'First Name' })
  @IsString()
  @IsNotEmpty()
  firstName!: string;

  @ApiProperty({ example: 'Doe', description: 'Last Name' })
  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @ApiPropertyOptional({ enum: UserRole, default: UserRole.CUSTOMER })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @ApiPropertyOptional({ example: '+15550192834', description: 'Phone number' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({
    example: 'c2f38d10-8a4b-4f91-9e2c-123456789abc',
    description: 'Branch UUID (optional)',
  })
  @IsString()
  @IsOptional()
  branchId?: string;
}

export class LoginDto {
  @ApiPropertyOptional({
    example: 'bf263805-3c3b-4d0a-a634-246b85ce7da1',
    description: 'Tenant UUID (optional)',
  })
  @IsString()
  @IsOptional()
  tenantId?: string;

  @ApiProperty({ example: 'admin@demogourmet.com', description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ example: 'Password123!', description: 'Password' })
  @IsString()
  @IsNotEmpty()
  password!: string;
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Refresh token string' })
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}

export class LogoutDto {
  @ApiProperty({ description: 'Refresh token to revoke' })
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}

export class RequestOtpDto {
  @ApiProperty({ example: 'tenant-uuid', description: 'Tenant UUID' })
  @IsString()
  @IsNotEmpty()
  tenantId!: string;

  @ApiProperty({ example: 'customer@example.com', description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;
}

export class VerifyOtpDto {
  @ApiProperty({ example: 'tenant-uuid', description: 'Tenant UUID' })
  @IsString()
  @IsNotEmpty()
  tenantId!: string;

  @ApiProperty({ example: 'customer@example.com', description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ example: '123456', description: '6-digit OTP code' })
  @IsString()
  @IsNotEmpty()
  code!: string;
}

export class OAuthLoginDto {
  @ApiProperty({ example: 'tenant-uuid', description: 'Tenant UUID' })
  @IsString()
  @IsNotEmpty()
  tenantId!: string;

  @ApiProperty({ example: 'GOOGLE', description: 'OAuth Provider (GOOGLE, APPLE, GITHUB)' })
  @IsString()
  @IsNotEmpty()
  provider!: string;

  @ApiProperty({ example: 'oauth-provider-user-id-123', description: 'Provider Account ID' })
  @IsString()
  @IsNotEmpty()
  providerId!: string;

  @ApiProperty({ example: 'user@example.com', description: 'Email from OAuth provider' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ example: 'John', description: 'First Name' })
  @IsString()
  @IsNotEmpty()
  firstName!: string;

  @ApiProperty({ example: 'Doe', description: 'Last Name' })
  @IsString()
  @IsNotEmpty()
  lastName!: string;
}

export class RevokeSessionDto {
  @ApiProperty({ description: 'Refresh token ID to revoke' })
  @IsString()
  @IsNotEmpty()
  sessionId!: string;
}

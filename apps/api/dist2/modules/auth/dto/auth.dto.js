'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r =
        c < 3
          ? target
          : desc === null
            ? (desc = Object.getOwnPropertyDescriptor(target, key))
            : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i]))
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function')
      return Reflect.metadata(k, v);
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.RevokeSessionDto =
  exports.OAuthLoginDto =
  exports.VerifyOtpDto =
  exports.RequestOtpDto =
  exports.LogoutDto =
  exports.RefreshTokenDto =
  exports.LoginDto =
  exports.RegisterDto =
    void 0;
const swagger_1 = require('@nestjs/swagger');
const class_validator_1 = require('class-validator');
const client_1 = require('@prisma/client');
class RegisterDto {
  tenantId;
  email;
  password;
  firstName;
  lastName;
  role;
  phone;
  branchId;
}
exports.RegisterDto = RegisterDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 'b0e45c47-7b25-4c07-88ab-d7e127df9691',
      description: 'Tenant UUID',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  RegisterDto.prototype,
  'tenantId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 'customer@example.com',
      description: 'User email address',
    }),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  RegisterDto.prototype,
  'email',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 'SecurePassword123!',
      description: 'Password (min 6 chars)',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    __metadata('design:type', String),
  ],
  RegisterDto.prototype,
  'password',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'John', description: 'First Name' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  RegisterDto.prototype,
  'firstName',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'Doe', description: 'Last Name' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  RegisterDto.prototype,
  'lastName',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      enum: client_1.UserRole,
      default: client_1.UserRole.CUSTOMER,
    }),
    (0, class_validator_1.IsEnum)(client_1.UserRole),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  RegisterDto.prototype,
  'role',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: '+15550192834', description: 'Phone number' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  RegisterDto.prototype,
  'phone',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      example: 'c2f38d10-8a4b-4f91-9e2c-123456789abc',
      description: 'Branch UUID (optional)',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  RegisterDto.prototype,
  'branchId',
  void 0,
);
class LoginDto {
  tenantId;
  email;
  password;
}
exports.LoginDto = LoginDto;
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      example: 'bf263805-3c3b-4d0a-a634-246b85ce7da1',
      description: 'Tenant UUID (optional)',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  LoginDto.prototype,
  'tenantId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 'admin@demogourmet.com',
      description: 'User email address',
    }),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  LoginDto.prototype,
  'email',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'Password123!', description: 'Password' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  LoginDto.prototype,
  'password',
  void 0,
);
class RefreshTokenDto {
  refreshToken;
}
exports.RefreshTokenDto = RefreshTokenDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Refresh token string' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  RefreshTokenDto.prototype,
  'refreshToken',
  void 0,
);
class LogoutDto {
  refreshToken;
}
exports.LogoutDto = LogoutDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Refresh token to revoke' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  LogoutDto.prototype,
  'refreshToken',
  void 0,
);
class RequestOtpDto {
  tenantId;
  email;
}
exports.RequestOtpDto = RequestOtpDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'tenant-uuid', description: 'Tenant UUID' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  RequestOtpDto.prototype,
  'tenantId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 'customer@example.com',
      description: 'User email address',
    }),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  RequestOtpDto.prototype,
  'email',
  void 0,
);
class VerifyOtpDto {
  tenantId;
  email;
  code;
}
exports.VerifyOtpDto = VerifyOtpDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'tenant-uuid', description: 'Tenant UUID' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  VerifyOtpDto.prototype,
  'tenantId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 'customer@example.com',
      description: 'User email address',
    }),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  VerifyOtpDto.prototype,
  'email',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: '123456', description: '6-digit OTP code' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  VerifyOtpDto.prototype,
  'code',
  void 0,
);
class OAuthLoginDto {
  tenantId;
  provider;
  providerId;
  email;
  firstName;
  lastName;
}
exports.OAuthLoginDto = OAuthLoginDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'tenant-uuid', description: 'Tenant UUID' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  OAuthLoginDto.prototype,
  'tenantId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 'GOOGLE',
      description: 'OAuth Provider (GOOGLE, APPLE, GITHUB)',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  OAuthLoginDto.prototype,
  'provider',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 'oauth-provider-user-id-123',
      description: 'Provider Account ID',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  OAuthLoginDto.prototype,
  'providerId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 'user@example.com',
      description: 'Email from OAuth provider',
    }),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  OAuthLoginDto.prototype,
  'email',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'John', description: 'First Name' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  OAuthLoginDto.prototype,
  'firstName',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'Doe', description: 'Last Name' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  OAuthLoginDto.prototype,
  'lastName',
  void 0,
);
class RevokeSessionDto {
  sessionId;
}
exports.RevokeSessionDto = RevokeSessionDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Refresh token ID to revoke' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  RevokeSessionDto.prototype,
  'sessionId',
  void 0,
);
//# sourceMappingURL=auth.dto.js.map

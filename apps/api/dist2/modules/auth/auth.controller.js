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
var __param =
  (this && this.__param) ||
  function (paramIndex, decorator) {
    return function (target, key) {
      decorator(target, key, paramIndex);
    };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.AuthController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const auth_service_1 = require('./auth.service');
const auth_dto_1 = require('./dto/auth.dto');
const jwt_auth_guard_1 = require('../../common/guards/jwt-auth.guard');
const current_user_decorator_1 = require('../../common/decorators/current-user.decorator');
let AuthController = class AuthController {
  authService;
  constructor(authService) {
    this.authService = authService;
  }
  async register(dto) {
    return this.authService.register(dto);
  }
  async login(dto) {
    return this.authService.login(dto);
  }
  async requestOtp(dto) {
    return this.authService.requestOtp(dto);
  }
  async verifyOtp(dto, req) {
    return this.authService.verifyOtp(dto, req.headers['user-agent'], req.ip);
  }
  async oauthLogin(dto, req) {
    return this.authService.oauthLogin(dto, req.headers['user-agent'], req.ip);
  }
  async refresh(dto) {
    return this.authService.refreshToken(dto);
  }
  async logout(dto) {
    return this.authService.logout(dto);
  }
  async getSessions(user) {
    return this.authService.getUserSessions(user.sub);
  }
  async revokeSession(user, sessionId) {
    return this.authService.revokeUserSession(user.sub, sessionId);
  }
  async getMe(user) {
    return this.authService.getMe(user.sub);
  }
};
exports.AuthController = AuthController;
__decorate(
  [
    (0, common_1.Post)('register'),
    (0, swagger_1.ApiOperation)({
      summary: 'Register a new customer or merchant user for a tenant',
    }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'User successfully registered' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Bad Request / Invalid input' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Conflict / User already exists' }),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [auth_dto_1.RegisterDto]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'register',
  null,
);
__decorate(
  [
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Authenticate user credentials and return JWT tokens' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Login successful' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized / Invalid credentials' }),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [auth_dto_1.LoginDto]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'login',
  null,
);
__decorate(
  [
    (0, common_1.Post)('otp/request'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Request OTP code for passwordless login' }),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [auth_dto_1.RequestOtpDto]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'requestOtp',
  null,
);
__decorate(
  [
    (0, common_1.Post)('otp/verify'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Verify OTP code and authenticate user' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [auth_dto_1.VerifyOtpDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'verifyOtp',
  null,
);
__decorate(
  [
    (0, common_1.Post)('oauth/login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Authenticate user using external OAuth provider' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [auth_dto_1.OAuthLoginDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'oauthLogin',
  null,
);
__decorate(
  [
    (0, common_1.Post)('refresh'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Rotate refresh token and issue new access token' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Tokens successfully refreshed' }),
    (0, swagger_1.ApiResponse)({
      status: 401,
      description: 'Unauthorized / Invalid or expired refresh token',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [auth_dto_1.RefreshTokenDto]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'refresh',
  null,
);
__decorate(
  [
    (0, common_1.Post)('logout'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Revoke active refresh token' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User logged out' }),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [auth_dto_1.LogoutDto]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'logout',
  null,
);
__decorate(
  [
    (0, common_1.Get)('sessions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get active device sessions for current user' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'getSessions',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('sessions/:sessionId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Revoke a specific device session' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'revokeSession',
  null,
);
__decorate(
  [
    (0, common_1.Get)('me'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get current authenticated user profile' }),
    (0, swagger_1.ApiResponse)({
      status: 200,
      description: 'Current user payload and database record',
    }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Unauthorized' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  AuthController.prototype,
  'getMe',
  null,
);
exports.AuthController = AuthController = __decorate(
  [
    (0, swagger_1.ApiTags)('Authentication'),
    (0, common_1.Controller)('auth'),
    __metadata('design:paramtypes', [auth_service_1.AuthService]),
  ],
  AuthController,
);
//# sourceMappingURL=auth.controller.js.map

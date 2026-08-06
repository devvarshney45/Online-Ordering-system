import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user and return JWT tokens' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  async login(@Body() body: { email: string; password?: string }) {
    return this.authService.login(body.email);
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a new customer or merchant staff' })
  async register(@Body() body: { email: string; name: string }) {
    return this.authService.register(body.email, body.name);
  }
}

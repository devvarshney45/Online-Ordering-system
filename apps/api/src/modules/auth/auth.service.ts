import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
  async login(email: string) {
    return {
      accessToken: `mock_jwt_token_for_${email}`,
      user: { email, role: 'CUSTOMER' },
    };
  }

  async register(email: string, name: string) {
    return {
      id: 'usr_mock_123',
      email,
      name,
      message: 'Registration successful',
    };
  }
}

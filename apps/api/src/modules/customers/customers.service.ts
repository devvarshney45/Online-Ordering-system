import { Injectable } from '@nestjs/common';

@Injectable()
export class CustomersService {
  async getProfile(id: string) {
    return {
      id,
      name: 'Sample Customer',
      email: 'customer@example.com',
      loyaltyPoints: 120,
    };
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from './common/prisma.service';
import { RedisService } from './common/redis.service';

@Injectable()
export class AppService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async getHealth() {
    const postgres = await this.prismaService.checkHealth();
    const redis = await this.redisService.checkHealth();

    const isHealthy = postgres.status === 'connected' && redis.status === 'connected';

    return {
      status: isHealthy ? 'healthy' : 'degraded',
      service: 'restaurant-management-saas-api',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      checks: {
        api: 'ok',
        database: postgres,
        redis: redis,
      },
    };
  }
}

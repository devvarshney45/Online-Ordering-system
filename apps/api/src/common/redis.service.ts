import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client!: Redis;

  onModuleInit() {
    const host = process.env.REDIS_HOST || 'localhost';
    const port = parseInt(process.env.REDIS_PORT || '6379', 10);
    this.client = new Redis({
      host,
      port,
      lazyConnect: true,
      retryStrategy: () => null,
    });
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit();
    }
  }

  getClient(): Redis {
    return this.client;
  }

  async checkHealth(): Promise<{ status: string; latencyMs?: number }> {
    const start = Date.now();
    try {
      if (this.client.status !== 'ready') {
        await this.client.connect();
      }
      const response = await this.client.ping();
      if (response === 'PONG') {
        return { status: 'connected', latencyMs: Date.now() - start };
      }
      return { status: `unexpected ping response: ${response}` };
    } catch (err) {
      return { status: `disconnected: ${(err as Error).message}` };
    }
  }
}

import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    if (process.env.NODE_ENV !== 'test') {
      try {
        await this.$connect();
        this.logger.log('PostgreSQL Prisma Client successfully connected.');
      } catch (err) {
        this.logger.warn(`PostgreSQL Prisma connection deferred: ${(err as Error).message}`);
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async checkHealth(): Promise<{ status: string; latencyMs?: number }> {
    const start = Date.now();
    try {
      await this.$queryRaw`SELECT 1`;
      return { status: 'connected', latencyMs: Date.now() - start };
    } catch (err) {
      return { status: `disconnected: ${(err as Error).message}` };
    }
  }
}

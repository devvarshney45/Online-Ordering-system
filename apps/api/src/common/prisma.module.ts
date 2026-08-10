import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { TenantCacheService } from './tenant-cache.service';

@Global()
@Module({
  providers: [PrismaService, TenantCacheService],
  exports: [PrismaService, TenantCacheService],
})
export class PrismaModule {}

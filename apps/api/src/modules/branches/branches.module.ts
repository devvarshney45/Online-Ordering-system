import { Module } from '@nestjs/common';
import { BranchesController } from './branches.controller';
import { BranchesService } from './branches.service';
import { BranchesRepository } from './branches.repository';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';

@Module({
  controllers: [BranchesController],
  providers: [BranchesService, BranchesRepository, PrismaService, TenantCacheService],
  exports: [BranchesService, BranchesRepository, TenantCacheService],
})
export class BranchesModule { }

import { Module } from '@nestjs/common';
import { BranchesController } from './branches.controller';
import { BranchesService } from './branches.service';
import { BranchesRepository } from './branches.repository';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [BranchesController],
  providers: [BranchesService, BranchesRepository, PrismaService],
  exports: [BranchesService, BranchesRepository],
})
export class BranchesModule { }

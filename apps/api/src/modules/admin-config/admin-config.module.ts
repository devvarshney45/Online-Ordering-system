import { Module } from '@nestjs/common';
import { AdminConfigController } from './admin-config.controller';
import { AdminConfigService } from './admin-config.service';
import { PosController } from './pos.controller';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [AdminConfigController, PosController],
  providers: [AdminConfigService, PrismaService],
  exports: [AdminConfigService],
})
export class AdminConfigModule {}

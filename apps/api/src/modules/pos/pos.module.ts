import { Module } from '@nestjs/common';
import { PosController } from './pos.controller';
import { PosService, MockPosAdapter } from './pos.service';

@Module({
  controllers: [PosController],
  providers: [PosService, MockPosAdapter],
  exports: [PosService],
})
export class PosModule {}

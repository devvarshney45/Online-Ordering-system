import { Module } from '@nestjs/common';
import { KitchenController } from './kitchen.controller';
import { KitchenService } from './kitchen.service';
import { KitchenGateway } from './kitchen.gateway';
import { OrdersModule } from '../orders/orders.module';
import { PrismaService } from '../../common/prisma.service';

@Module({
  imports: [OrdersModule],
  controllers: [KitchenController],
  providers: [KitchenService, KitchenGateway, PrismaService],
  exports: [KitchenService, KitchenGateway],
})
export class KitchenModule {}

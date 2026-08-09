import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './orders.repository';
import { CartModule } from '../cart/cart.module';
import { InventoryModule } from '../inventory/inventory.module';
import { QrCodesModule } from '../qr-codes/qr-codes.module';
import { AdminConfigModule } from '../admin-config/admin-config.module';
import { PrismaService } from '../../common/prisma.service';

@Module({
  imports: [CartModule, InventoryModule, QrCodesModule, AdminConfigModule],
  controllers: [OrdersController],
  providers: [OrdersService, OrdersRepository, PrismaService],
  exports: [OrdersService, OrdersRepository],
})
export class OrdersModule {}

import { Module } from '@nestjs/common';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { PrismaService } from '../../common/prisma.service';
import { TenantCacheService } from '../../common/tenant-cache.service';
import { OrdersModule } from '../orders/orders.module';
import { CartModule } from '../cart/cart.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [OrdersModule, CartModule, PaymentsModule],
  controllers: [CheckoutController],
  providers: [CheckoutService, PrismaService, TenantCacheService],
  exports: [CheckoutService],
})
export class CheckoutModule {}

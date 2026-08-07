import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './common/prisma.module';
import { RedisService } from './common/redis.service';
import { validateEnvironment } from './common/env.validation';

import { AuthModule } from './modules/auth/auth.module';
import { MenuModule } from './modules/menu/menu.module';
import { CartModule } from './modules/cart/cart.module';
import { OrdersModule } from './modules/orders/orders.module';
import { BranchesModule } from './modules/branches/branches.module';
import { QrCodesModule } from './modules/qr-codes/qr-codes.module';
import { KitchenModule } from './modules/kitchen/kitchen.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReportingModule } from './modules/reporting/reporting.module';
import { CouponsModule } from './modules/coupons/coupons.module';
import { LoyaltyModule } from './modules/loyalty/loyalty.module';
import { TenantsModule } from './modules/tenants/tenants.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { CheckoutModule } from './modules/checkout/checkout.module';
import { CustomersModule } from './modules/customers/customers.module';
import { DeliveryModule } from './modules/delivery/delivery.module';
import { AdminConfigModule } from './modules/admin-config/admin-config.module';
import { TablesModule } from './modules/tables/tables.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { ShiftsModule } from './modules/shifts/shifts.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { PosModule } from './modules/pos/pos.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironment,
    }),
    EventEmitterModule.forRoot(),
    PrismaModule,
    AuthModule,
    MenuModule,
    CartModule,
    OrdersModule,
    BranchesModule,
    QrCodesModule,
    KitchenModule,
    NotificationsModule,
    ReportingModule,
    CouponsModule,
    LoyaltyModule,
    TenantsModule,
    PaymentsModule,
    CheckoutModule,
    CustomersModule,
    DeliveryModule,
    AdminConfigModule,
    TablesModule,
    InventoryModule,
    ShiftsModule,
    SubscriptionsModule,
    PosModule,
  ],
  controllers: [AppController],
  providers: [AppService, RedisService],
  exports: [RedisService],
})
export class AppModule {}

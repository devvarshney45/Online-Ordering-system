import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './common/prisma.service';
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

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironment,
    }),
    EventEmitterModule.forRoot(),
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
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService, RedisService],
  exports: [PrismaService, RedisService],
})
export class AppModule {}

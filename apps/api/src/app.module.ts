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

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironment,
    }),
    EventEmitterModule.forRoot(),
    AuthModule,
    MenuModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService, RedisService],
  exports: [PrismaService, RedisService],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { CartRepository } from './cart.repository';
import { PrismaService } from '../../common/prisma.service';
import { RedisService } from '../../common/redis.service';

@Module({
  controllers: [CartController],
  providers: [CartService, CartRepository, PrismaService, RedisService],
  exports: [CartService, CartRepository],
})
export class CartModule {}

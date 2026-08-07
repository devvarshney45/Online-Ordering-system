import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { OrderType } from '@prisma/client';
import { CreateOrderItemDto } from '../../orders/dto/orders.dto';

export class ProcessCheckoutDto {
  @ApiProperty({ example: 'tenant-uuid', description: 'Tenant ID' })
  @IsString()
  @IsNotEmpty()
  tenantId!: string;

  @ApiProperty({ example: 'branch-uuid', description: 'Branch ID' })
  @IsString()
  @IsNotEmpty()
  branchId!: string;

  @ApiPropertyOptional({ example: 'session-123', description: 'Cart Session ID' })
  @IsString()
  @IsOptional()
  cartSessionId?: string;

  @ApiProperty({ enum: OrderType, default: OrderType.DELIVERY })
  @IsEnum(OrderType)
  type!: OrderType;

  @ApiPropertyOptional({ type: [CreateOrderItemDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items?: CreateOrderItemDto[];

  @ApiPropertyOptional({ description: 'Delivery address object' })
  @IsOptional()
  deliveryAddress?: any;

  @ApiPropertyOptional({ example: 'TABLE-05' })
  @IsString()
  @IsOptional()
  tableNumber?: string;

  @ApiPropertyOptional({ example: 'qr-uuid' })
  @IsString()
  @IsOptional()
  qrCodeId?: string;

  @ApiPropertyOptional({ example: '2026-08-08T18:00:00.000Z' })
  @IsString()
  @IsOptional()
  scheduledAt?: string;

  @ApiPropertyOptional({ example: 'SAVE10' })
  @IsString()
  @IsOptional()
  couponCode?: string;

  @ApiPropertyOptional({ example: 'Extra sauce please' })
  @IsString()
  @IsOptional()
  notes?: string;
}

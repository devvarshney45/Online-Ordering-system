import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { OrderStatus } from '@prisma/client';

export class UpdateTicketStatusDto {
  @ApiProperty({
    enum: OrderStatus,
    description: 'New order status for kitchen ticket',
    example: OrderStatus.PREPARING,
  })
  @IsEnum(OrderStatus)
  @IsNotEmpty()
  status!: OrderStatus;

  @ApiPropertyOptional({
    description: 'Optional kitchen staff note',
    example: 'Started grilling burgers',
  })
  @IsString()
  @IsOptional()
  note?: string;
}

export class KitchenTicketItemDto {
  @ApiProperty({ example: 'item-uuid-1' })
  menuItemId!: string;

  @ApiProperty({ example: 'Burger Deluxe' })
  menuItemName!: string;

  @ApiProperty({ example: 2 })
  quantity!: number;

  @ApiPropertyOptional({ example: [{ optionName: 'Extra Cheese', additionalPrice: 1.5 }] })
  selectedOptions?: unknown;

  @ApiPropertyOptional({ example: 'No pickles' })
  notes?: string | null;
}

export class KitchenTicketDto {
  @ApiProperty({ example: 'order-uuid-1' })
  id!: string;

  @ApiProperty({ example: 'ORD-20260806-0001' })
  orderNumber!: string;

  @ApiProperty({ example: 'tenant-uuid-1' })
  tenantId!: string;

  @ApiProperty({ example: 'branch-uuid-1' })
  branchId!: string;

  @ApiProperty({ enum: OrderStatus, example: OrderStatus.PREPARING })
  status!: OrderStatus;

  @ApiProperty({ example: 'TAKEAWAY' })
  type!: string;

  @ApiPropertyOptional({ example: 'Table 5' })
  tableNumber?: string | null;

  @ApiProperty({ type: [KitchenTicketItemDto] })
  items!: KitchenTicketItemDto[];

  @ApiProperty({ example: '2026-08-06T15:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: 12, description: 'Minutes elapsed since order was created' })
  elapsedMinutes!: number;
}

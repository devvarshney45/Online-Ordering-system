import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsArray,
  IsInt,
  ValidateNested,
  IsNotEmpty,
  Min,
  IsObject,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderType, OrderStatus } from '@prisma/client';

export class OrderItemOptionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  optionGroupId!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  optionId!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  optionName!: string;

  @ApiProperty()
  additionalPrice!: number;
}

export class CreateOrderItemDto {
  @ApiProperty({ description: 'Menu item ID' })
  @IsString()
  @IsNotEmpty()
  menuItemId!: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  quantity!: number;

  @ApiPropertyOptional({ type: [OrderItemOptionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemOptionDto)
  selectedOptions?: OrderItemOptionDto[];

  @ApiPropertyOptional({ description: 'Special instructions for this item' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class DeliveryAddressDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  street!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  city!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  postalCode!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  instructions?: string;
}

export class CreateOrderDto {
  @ApiPropertyOptional({ description: 'Tenant ID or slug' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ description: 'Branch ID for this order' })
  @IsString()
  @IsNotEmpty()
  branchId!: string;

  @ApiProperty({ enum: OrderType, description: 'Order type: DINE_IN, TAKEAWAY, or DELIVERY' })
  @IsEnum(OrderType)
  type!: OrderType;

  @ApiProperty({ description: 'Order line items', type: [CreateOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];

  @ApiPropertyOptional({ description: 'Table number for dine-in orders' })
  @IsOptional()
  @IsString()
  tableNumber?: string;

  @ApiPropertyOptional({ description: 'QR code ID used to establish branch/table context' })
  @IsOptional()
  @IsString()
  qrCodeId?: string;

  @ApiPropertyOptional({
    description: 'Delivery address (required for DELIVERY orders)',
    type: DeliveryAddressDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => DeliveryAddressDto)
  deliveryAddress?: DeliveryAddressDto;

  @ApiPropertyOptional({ description: 'Optional order-level notes' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'Cart session ID to clear after order placement' })
  @IsOptional()
  @IsString()
  cartSessionId?: string;

  @ApiPropertyOptional({ description: 'Schedule order for future (ISO datetime)' })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional({ description: 'Coupon code to apply' })
  @IsOptional()
  @IsString()
  couponCode?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: OrderStatus, description: 'New order status' })
  @IsEnum(OrderStatus)
  status!: OrderStatus;

  @ApiPropertyOptional({ description: 'Optional note about the status change' })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({ description: 'Assigned driver user ID for delivery orders' })
  @IsOptional()
  @IsString()
  driverId?: string;

  @ApiPropertyOptional({ description: 'Customer Delivery OTP required when completing delivery' })
  @IsOptional()
  @IsString()
  otpCode?: string;
}

export class OrderFiltersDto {
  @ApiPropertyOptional({ enum: OrderStatus })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiPropertyOptional({ enum: OrderType })
  @IsOptional()
  @IsEnum(OrderType)
  type?: OrderType;

  @ApiPropertyOptional({ description: 'Branch ID filter' })
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiPropertyOptional({ description: 'Results per page', default: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number = 20;

  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, Length } from 'class-validator';

export class AssignDriverDto {
  @ApiProperty({
    description: 'User UUID of the assigned delivery driver',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  driverId!: string;
}

export class VerifyOtpDto {
  @ApiProperty({ description: '6-digit OTP provided by customer upon delivery', example: '582910' })
  @IsString()
  @IsNotEmpty()
  @Length(6, 6, { message: 'OTP must be exactly 6 numeric digits' })
  otp!: string;
}

export class DeliveryStatusDto {
  @ApiProperty({ example: 'order-uuid-1' })
  orderId!: string;

  @ApiProperty({ example: 'ORD-20260806-0001' })
  orderNumber!: string;

  @ApiProperty({ example: 'driver-uuid-1' })
  driverId!: string;

  @ApiProperty({ example: 'OUT_FOR_DELIVERY' })
  status!: string;

  @ApiProperty({ example: '123 Main Street, Apt 4B' })
  deliveryAddress!: unknown;

  @ApiPropertyOptional({ example: '582910' })
  otp?: string;
}

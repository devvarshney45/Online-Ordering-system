import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class ValidateCouponDto {
  @ApiProperty({ description: 'Coupon code', example: 'SAVE10' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Order subtotal amount', example: 25.0 })
  @IsString()
  @IsNotEmpty()
  subtotal!: string;
}

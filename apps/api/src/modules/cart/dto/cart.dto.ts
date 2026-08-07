import {
  IsString,
  IsOptional,
  IsInt,
  IsArray,
  ValidateNested,
  IsUUID,
  IsNotEmpty,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SelectedOptionDto {
  @ApiProperty({ description: 'Option group ID' })
  @IsString()
  @IsNotEmpty()
  optionGroupId!: string;

  @ApiProperty({ description: 'Option ID' })
  @IsString()
  @IsNotEmpty()
  optionId!: string;

  @ApiProperty({ description: 'Option name for display' })
  @IsString()
  @IsNotEmpty()
  optionName!: string;

  @ApiProperty({ description: 'Additional price for this option' })
  additionalPrice!: number;
}

export class AddCartItemDto {
  @ApiPropertyOptional({ description: 'Tenant ID or slug' })
  @IsOptional()
  @IsString()
  tenantId?: string;

  @ApiProperty({ description: 'Menu item ID to add' })
  @IsString()
  @IsNotEmpty()
  menuItemId!: string;

  @ApiProperty({ description: 'Quantity', minimum: 1, maximum: 99 })
  @IsInt()
  @Min(1)
  @Max(99)
  quantity!: number;

  @ApiPropertyOptional({ description: 'Selected option customizations', type: [SelectedOptionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectedOptionDto)
  selectedOptions?: SelectedOptionDto[];

  @ApiPropertyOptional({ description: 'Special instructions for this item' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateCartItemDto {
  @ApiProperty({ description: 'New quantity (0 to remove)', minimum: 0, maximum: 99 })
  @IsInt()
  @Min(0)
  @Max(99)
  quantity!: number;

  @ApiPropertyOptional({ description: 'Selected option customizations', type: [SelectedOptionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectedOptionDto)
  selectedOptions?: SelectedOptionDto[];

  @ApiPropertyOptional({ description: 'Special instructions for this item' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CartItemResponseDto {
  id!: string;
  menuItemId!: string;
  menuItemName!: string;
  menuItemImageUrl?: string | null;
  quantity!: number;
  unitPrice!: number;
  selectedOptions!: SelectedOptionDto[];
  notes?: string | null;
  lineTotal!: number;
}

export class CartResponseDto {
  sessionId!: string;
  tenantId!: string;
  branchId?: string | null;
  items!: CartItemResponseDto[];
  itemCount!: number;
  subtotal!: number;
  estimatedTax!: number;
  total!: number;
  expiresAt!: Date;
}

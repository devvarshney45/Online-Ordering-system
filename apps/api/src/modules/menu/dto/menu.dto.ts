import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RecordStatus } from '@prisma/client';

// --- Category DTOs ---

export class CreateCategoryDto {
  @ApiProperty({ example: 'Gourmet Burgers', description: 'Category name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'Handcrafted artisan beef burgers', description: 'Description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 1, description: 'Display ordering priority' })
  @IsInt()
  @Min(0)
  @IsOptional()
  displayOrder?: number;

  @ApiPropertyOptional({ enum: RecordStatus, default: RecordStatus.ACTIVE })
  @IsEnum(RecordStatus)
  @IsOptional()
  status?: RecordStatus;
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

export class CategoryOrderItemDto {
  @ApiProperty({ example: 'c1f2e3d4-5678-90ab-cdef-1234567890ab' })
  @IsString()
  @IsNotEmpty()
  id!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(0)
  displayOrder!: number;
}

export class ReorderCategoriesDto {
  @ApiProperty({ type: [CategoryOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CategoryOrderItemDto)
  categoryOrders!: CategoryOrderItemDto[];
}

// --- Menu Item DTOs ---

export class CreateMenuItemDto {
  @ApiProperty({ example: 'cat-123-uuid', description: 'Menu Category UUID' })
  @IsString()
  @IsNotEmpty()
  categoryId!: string;

  @ApiPropertyOptional({ example: 'branch-123-uuid', description: 'Branch UUID (optional)' })
  @IsString()
  @IsOptional()
  branchId?: string;

  @ApiPropertyOptional({ example: 'BURGER-001', description: 'Unique SKU per tenant' })
  @IsString()
  @IsOptional()
  sku?: string;

  @ApiProperty({ example: 'Truffle Bacon Cheeseburger' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'Prime Angus patty with truffle mayo' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 14.99, description: 'Price in major currency units' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price!: number;

  @ApiPropertyOptional({ example: 5.0, description: 'Tax percentage rate' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  taxRate?: number;

  @ApiPropertyOptional({ example: 15, description: 'Preparation time in minutes' })
  @IsInt()
  @Min(0)
  @IsOptional()
  prepTimeMinutes?: number;

  @ApiPropertyOptional({ example: 'https://images.example.com/burger.png' })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;

  @ApiPropertyOptional({ example: false, default: false })
  @IsBoolean()
  @IsOptional()
  isVegetarian?: boolean;

  @ApiPropertyOptional({ example: false, default: false })
  @IsBoolean()
  @IsOptional()
  isVegan?: boolean;

  @ApiPropertyOptional({ example: false, default: false })
  @IsBoolean()
  @IsOptional()
  isGlutenFree?: boolean;

  @ApiPropertyOptional({ enum: RecordStatus, default: RecordStatus.ACTIVE })
  @IsEnum(RecordStatus)
  @IsOptional()
  status?: RecordStatus;
}

export class UpdateMenuItemDto extends PartialType(CreateMenuItemDto) {}

export class QueryMenuItemDto {
  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ example: 10, default: 10 })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  limit?: number = 10;

  @ApiPropertyOptional({ example: 'cat-uuid' })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @ApiPropertyOptional({ example: 'branch-uuid' })
  @IsString()
  @IsOptional()
  branchId?: string;

  @ApiPropertyOptional({ enum: RecordStatus })
  @IsEnum(RecordStatus)
  @IsOptional()
  status?: RecordStatus;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isAvailable?: boolean;

  @ApiPropertyOptional({ example: 'burger' })
  @IsString()
  @IsOptional()
  search?: string;
}

export class UpdateAvailabilityDto {
  @ApiProperty({ example: false, description: 'Item availability state' })
  @IsBoolean()
  isAvailable!: boolean;
}

// --- Option Group DTOs ---

export class CreateOptionGroupDto {
  @ApiProperty({ example: 'Cheese Selection' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 1, default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  minSelect?: number = 0;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  maxSelect?: number = 1;

  @ApiPropertyOptional({ example: true, default: false })
  @IsBoolean()
  @IsOptional()
  isRequired?: boolean = false;
}

export class UpdateOptionGroupDto extends PartialType(CreateOptionGroupDto) {}

// --- Option DTOs ---

export class CreateOptionDto {
  @ApiProperty({ example: 'Aged Cheddar' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 1.5, default: 0.0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  additionalPrice?: number = 0.0;

  @ApiPropertyOptional({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean = true;
}

export class UpdateOptionDto extends PartialType(CreateOptionDto) {}

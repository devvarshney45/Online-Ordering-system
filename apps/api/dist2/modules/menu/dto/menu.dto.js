'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r =
        c < 3
          ? target
          : desc === null
            ? (desc = Object.getOwnPropertyDescriptor(target, key))
            : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i]))
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function')
      return Reflect.metadata(k, v);
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.UpdateOptionDto =
  exports.CreateOptionDto =
  exports.UpdateOptionGroupDto =
  exports.CreateOptionGroupDto =
  exports.UpdateAvailabilityDto =
  exports.QueryMenuItemDto =
  exports.UpdateMenuItemDto =
  exports.CreateMenuItemDto =
  exports.ReorderCategoriesDto =
  exports.CategoryOrderItemDto =
  exports.UpdateCategoryDto =
  exports.CreateCategoryDto =
    void 0;
const swagger_1 = require('@nestjs/swagger');
const class_validator_1 = require('class-validator');
const class_transformer_1 = require('class-transformer');
const client_1 = require('@prisma/client');
class CreateCategoryDto {
  name;
  description;
  displayOrder;
  status;
}
exports.CreateCategoryDto = CreateCategoryDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'Gourmet Burgers', description: 'Category name' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreateCategoryDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      example: 'Handcrafted artisan beef burgers',
      description: 'Description',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateCategoryDto.prototype,
  'description',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 1, description: 'Display ordering priority' }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Number),
  ],
  CreateCategoryDto.prototype,
  'displayOrder',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      enum: client_1.RecordStatus,
      default: client_1.RecordStatus.ACTIVE,
    }),
    (0, class_validator_1.IsEnum)(client_1.RecordStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateCategoryDto.prototype,
  'status',
  void 0,
);
class UpdateCategoryDto extends (0, swagger_1.PartialType)(CreateCategoryDto) {}
exports.UpdateCategoryDto = UpdateCategoryDto;
class CategoryOrderItemDto {
  id;
  displayOrder;
}
exports.CategoryOrderItemDto = CategoryOrderItemDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'c1f2e3d4-5678-90ab-cdef-1234567890ab' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CategoryOrderItemDto.prototype,
  'id',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 1 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata('design:type', Number),
  ],
  CategoryOrderItemDto.prototype,
  'displayOrder',
  void 0,
);
class ReorderCategoriesDto {
  categoryOrders;
}
exports.ReorderCategoriesDto = ReorderCategoriesDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ type: [CategoryOrderItemDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => CategoryOrderItemDto),
    __metadata('design:type', Array),
  ],
  ReorderCategoriesDto.prototype,
  'categoryOrders',
  void 0,
);
class CreateMenuItemDto {
  categoryId;
  branchId;
  sku;
  name;
  description;
  price;
  taxRate;
  prepTimeMinutes;
  imageUrl;
  isAvailable;
  isVegetarian;
  isVegan;
  isGlutenFree;
  status;
}
exports.CreateMenuItemDto = CreateMenuItemDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'cat-123-uuid', description: 'Menu Category UUID' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreateMenuItemDto.prototype,
  'categoryId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      example: 'branch-123-uuid',
      description: 'Branch UUID (optional)',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateMenuItemDto.prototype,
  'branchId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      example: 'BURGER-001',
      description: 'Unique SKU per tenant',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateMenuItemDto.prototype,
  'sku',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'Truffle Bacon Cheeseburger' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreateMenuItemDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'Prime Angus patty with truffle mayo' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateMenuItemDto.prototype,
  'description',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 14.99, description: 'Price in major currency units' }),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }),
    (0, class_validator_1.Min)(0),
    __metadata('design:type', Number),
  ],
  CreateMenuItemDto.prototype,
  'price',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 5.0, description: 'Tax percentage rate' }),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Number),
  ],
  CreateMenuItemDto.prototype,
  'taxRate',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 15, description: 'Preparation time in minutes' }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Number),
  ],
  CreateMenuItemDto.prototype,
  'prepTimeMinutes',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'https://images.example.com/burger.png' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateMenuItemDto.prototype,
  'imageUrl',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: true, default: true }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Boolean),
  ],
  CreateMenuItemDto.prototype,
  'isAvailable',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: false, default: false }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Boolean),
  ],
  CreateMenuItemDto.prototype,
  'isVegetarian',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: false, default: false }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Boolean),
  ],
  CreateMenuItemDto.prototype,
  'isVegan',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: false, default: false }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Boolean),
  ],
  CreateMenuItemDto.prototype,
  'isGlutenFree',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      enum: client_1.RecordStatus,
      default: client_1.RecordStatus.ACTIVE,
    }),
    (0, class_validator_1.IsEnum)(client_1.RecordStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateMenuItemDto.prototype,
  'status',
  void 0,
);
class UpdateMenuItemDto extends (0, swagger_1.PartialType)(CreateMenuItemDto) {}
exports.UpdateMenuItemDto = UpdateMenuItemDto;
class QueryMenuItemDto {
  page = 1;
  limit = 10;
  categoryId;
  branchId;
  status;
  isAvailable;
  search;
}
exports.QueryMenuItemDto = QueryMenuItemDto;
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 1, default: 1 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    __metadata('design:type', Number),
  ],
  QueryMenuItemDto.prototype,
  'page',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 10, default: 10 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    __metadata('design:type', Number),
  ],
  QueryMenuItemDto.prototype,
  'limit',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'cat-uuid' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  QueryMenuItemDto.prototype,
  'categoryId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'branch-uuid' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  QueryMenuItemDto.prototype,
  'branchId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ enum: client_1.RecordStatus }),
    (0, class_validator_1.IsEnum)(client_1.RecordStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  QueryMenuItemDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: true }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Boolean),
    __metadata('design:type', Boolean),
  ],
  QueryMenuItemDto.prototype,
  'isAvailable',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'burger' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  QueryMenuItemDto.prototype,
  'search',
  void 0,
);
class UpdateAvailabilityDto {
  isAvailable;
}
exports.UpdateAvailabilityDto = UpdateAvailabilityDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: false, description: 'Item availability state' }),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateAvailabilityDto.prototype,
  'isAvailable',
  void 0,
);
class CreateOptionGroupDto {
  name;
  minSelect = 0;
  maxSelect = 1;
  isRequired = false;
}
exports.CreateOptionGroupDto = CreateOptionGroupDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'Cheese Selection' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreateOptionGroupDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 1, default: 0 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Number),
  ],
  CreateOptionGroupDto.prototype,
  'minSelect',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 1, default: 1 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Number),
  ],
  CreateOptionGroupDto.prototype,
  'maxSelect',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: true, default: false }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Boolean),
  ],
  CreateOptionGroupDto.prototype,
  'isRequired',
  void 0,
);
class UpdateOptionGroupDto extends (0, swagger_1.PartialType)(CreateOptionGroupDto) {}
exports.UpdateOptionGroupDto = UpdateOptionGroupDto;
class CreateOptionDto {
  name;
  additionalPrice = 0.0;
  isAvailable = true;
}
exports.CreateOptionDto = CreateOptionDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'Aged Cheddar' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreateOptionDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 1.5, default: 0.0 }),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Number),
  ],
  CreateOptionDto.prototype,
  'additionalPrice',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: true, default: true }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Boolean),
  ],
  CreateOptionDto.prototype,
  'isAvailable',
  void 0,
);
class UpdateOptionDto extends (0, swagger_1.PartialType)(CreateOptionDto) {}
exports.UpdateOptionDto = UpdateOptionDto;
//# sourceMappingURL=menu.dto.js.map

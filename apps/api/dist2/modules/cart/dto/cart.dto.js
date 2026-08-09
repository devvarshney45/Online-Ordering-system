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
exports.CartResponseDto =
  exports.CartItemResponseDto =
  exports.UpdateCartItemDto =
  exports.AddCartItemDto =
  exports.SelectedOptionDto =
    void 0;
const class_validator_1 = require('class-validator');
const class_transformer_1 = require('class-transformer');
const swagger_1 = require('@nestjs/swagger');
class SelectedOptionDto {
  optionGroupId;
  optionId;
  optionName;
  additionalPrice;
}
exports.SelectedOptionDto = SelectedOptionDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Option group ID' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  SelectedOptionDto.prototype,
  'optionGroupId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Option ID' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  SelectedOptionDto.prototype,
  'optionId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Option name for display' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  SelectedOptionDto.prototype,
  'optionName',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Additional price for this option' }),
    __metadata('design:type', Number),
  ],
  SelectedOptionDto.prototype,
  'additionalPrice',
  void 0,
);
class AddCartItemDto {
  tenantId;
  menuItemId;
  quantity;
  selectedOptions;
  notes;
}
exports.AddCartItemDto = AddCartItemDto;
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Tenant ID or slug' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  AddCartItemDto.prototype,
  'tenantId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Menu item ID to add' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  AddCartItemDto.prototype,
  'menuItemId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Quantity', minimum: 1, maximum: 99 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(99),
    __metadata('design:type', Number),
  ],
  AddCartItemDto.prototype,
  'quantity',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      description: 'Selected option customizations',
      type: [SelectedOptionDto],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => SelectedOptionDto),
    __metadata('design:type', Array),
  ],
  AddCartItemDto.prototype,
  'selectedOptions',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Special instructions for this item' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  AddCartItemDto.prototype,
  'notes',
  void 0,
);
class UpdateCartItemDto {
  quantity;
  selectedOptions;
  notes;
}
exports.UpdateCartItemDto = UpdateCartItemDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      description: 'New quantity (0 to remove)',
      minimum: 0,
      maximum: 99,
    }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(99),
    __metadata('design:type', Number),
  ],
  UpdateCartItemDto.prototype,
  'quantity',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      description: 'Selected option customizations',
      type: [SelectedOptionDto],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => SelectedOptionDto),
    __metadata('design:type', Array),
  ],
  UpdateCartItemDto.prototype,
  'selectedOptions',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Special instructions for this item' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateCartItemDto.prototype,
  'notes',
  void 0,
);
class CartItemResponseDto {
  id;
  menuItemId;
  menuItemName;
  menuItemImageUrl;
  quantity;
  unitPrice;
  selectedOptions;
  notes;
  lineTotal;
}
exports.CartItemResponseDto = CartItemResponseDto;
class CartResponseDto {
  sessionId;
  tenantId;
  branchId;
  items;
  itemCount;
  subtotal;
  estimatedTax;
  total;
  expiresAt;
}
exports.CartResponseDto = CartResponseDto;
//# sourceMappingURL=cart.dto.js.map

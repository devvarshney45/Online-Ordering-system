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
exports.OrderFiltersDto =
  exports.UpdateOrderStatusDto =
  exports.CreateOrderDto =
  exports.DeliveryAddressDto =
  exports.CreateOrderItemDto =
  exports.OrderItemOptionDto =
    void 0;
const class_validator_1 = require('class-validator');
const class_transformer_1 = require('class-transformer');
const swagger_1 = require('@nestjs/swagger');
const client_1 = require('@prisma/client');
class OrderItemOptionDto {
  optionGroupId;
  optionId;
  optionName;
  additionalPrice;
}
exports.OrderItemOptionDto = OrderItemOptionDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  OrderItemOptionDto.prototype,
  'optionGroupId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  OrderItemOptionDto.prototype,
  'optionId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  OrderItemOptionDto.prototype,
  'optionName',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)(), __metadata('design:type', Number)],
  OrderItemOptionDto.prototype,
  'additionalPrice',
  void 0,
);
class CreateOrderItemDto {
  menuItemId;
  quantity;
  selectedOptions;
  notes;
}
exports.CreateOrderItemDto = CreateOrderItemDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Menu item ID' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreateOrderItemDto.prototype,
  'menuItemId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ minimum: 1 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata('design:type', Number),
  ],
  CreateOrderItemDto.prototype,
  'quantity',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ type: [OrderItemOptionDto] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => OrderItemOptionDto),
    __metadata('design:type', Array),
  ],
  CreateOrderItemDto.prototype,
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
  CreateOrderItemDto.prototype,
  'notes',
  void 0,
);
class DeliveryAddressDto {
  street;
  city;
  postalCode;
  instructions;
}
exports.DeliveryAddressDto = DeliveryAddressDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  DeliveryAddressDto.prototype,
  'street',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  DeliveryAddressDto.prototype,
  'city',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  DeliveryAddressDto.prototype,
  'postalCode',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  DeliveryAddressDto.prototype,
  'instructions',
  void 0,
);
class CreateOrderDto {
  tenantId;
  branchId;
  type;
  items;
  tableNumber;
  qrCodeId;
  deliveryAddress;
  notes;
  cartSessionId;
  scheduledAt;
  couponCode;
}
exports.CreateOrderDto = CreateOrderDto;
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Tenant ID or slug' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateOrderDto.prototype,
  'tenantId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Branch ID for this order' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreateOrderDto.prototype,
  'branchId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      enum: client_1.OrderType,
      description: 'Order type: DINE_IN, TAKEAWAY, or DELIVERY',
    }),
    (0, class_validator_1.IsEnum)(client_1.OrderType),
    __metadata('design:type', String),
  ],
  CreateOrderDto.prototype,
  'type',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Order line items', type: [CreateOrderItemDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => CreateOrderItemDto),
    __metadata('design:type', Array),
  ],
  CreateOrderDto.prototype,
  'items',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Table number for dine-in orders' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateOrderDto.prototype,
  'tableNumber',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      description: 'QR code ID used to establish branch/table context',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateOrderDto.prototype,
  'qrCodeId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      description: 'Delivery address (required for DELIVERY orders)',
      type: DeliveryAddressDto,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => DeliveryAddressDto),
    __metadata('design:type', DeliveryAddressDto),
  ],
  CreateOrderDto.prototype,
  'deliveryAddress',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Optional order-level notes' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateOrderDto.prototype,
  'notes',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      description: 'Cart session ID to clear after order placement',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateOrderDto.prototype,
  'cartSessionId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Schedule order for future (ISO datetime)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  CreateOrderDto.prototype,
  'scheduledAt',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Coupon code to apply' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateOrderDto.prototype,
  'couponCode',
  void 0,
);
class UpdateOrderStatusDto {
  status;
  note;
}
exports.UpdateOrderStatusDto = UpdateOrderStatusDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ enum: client_1.OrderStatus, description: 'New order status' }),
    (0, class_validator_1.IsEnum)(client_1.OrderStatus),
    __metadata('design:type', String),
  ],
  UpdateOrderStatusDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Optional note about the status change' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateOrderStatusDto.prototype,
  'note',
  void 0,
);
class OrderFiltersDto {
  status;
  type;
  branchId;
  limit = 20;
  page = 1;
}
exports.OrderFiltersDto = OrderFiltersDto;
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ enum: client_1.OrderStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.OrderStatus),
    __metadata('design:type', String),
  ],
  OrderFiltersDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ enum: client_1.OrderType }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.OrderType),
    __metadata('design:type', String),
  ],
  OrderFiltersDto.prototype,
  'type',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Branch ID filter' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  OrderFiltersDto.prototype,
  'branchId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Results per page', default: 20 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_transformer_1.Type)(() => Number),
    __metadata('design:type', Number),
  ],
  OrderFiltersDto.prototype,
  'limit',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Page number', default: 1 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_transformer_1.Type)(() => Number),
    __metadata('design:type', Number),
  ],
  OrderFiltersDto.prototype,
  'page',
  void 0,
);
//# sourceMappingURL=orders.dto.js.map

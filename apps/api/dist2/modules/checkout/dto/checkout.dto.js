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
exports.ProcessCheckoutDto = void 0;
const swagger_1 = require('@nestjs/swagger');
const class_validator_1 = require('class-validator');
const class_transformer_1 = require('class-transformer');
const client_1 = require('@prisma/client');
const orders_dto_1 = require('../../orders/dto/orders.dto');
class ProcessCheckoutDto {
  tenantId;
  branchId;
  cartSessionId;
  type;
  items;
  deliveryAddress;
  tableNumber;
  qrCodeId;
  scheduledAt;
  couponCode;
  notes;
}
exports.ProcessCheckoutDto = ProcessCheckoutDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'tenant-uuid', description: 'Tenant ID' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  ProcessCheckoutDto.prototype,
  'tenantId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'branch-uuid', description: 'Branch ID' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  ProcessCheckoutDto.prototype,
  'branchId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'session-123', description: 'Cart Session ID' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  ProcessCheckoutDto.prototype,
  'cartSessionId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ enum: client_1.OrderType, default: client_1.OrderType.DELIVERY }),
    (0, class_validator_1.IsEnum)(client_1.OrderType),
    __metadata('design:type', String),
  ],
  ProcessCheckoutDto.prototype,
  'type',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ type: [orders_dto_1.CreateOrderItemDto] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => orders_dto_1.CreateOrderItemDto),
    __metadata('design:type', Array),
  ],
  ProcessCheckoutDto.prototype,
  'items',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ description: 'Delivery address object' }),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Object),
  ],
  ProcessCheckoutDto.prototype,
  'deliveryAddress',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'TABLE-05' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  ProcessCheckoutDto.prototype,
  'tableNumber',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'qr-uuid' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  ProcessCheckoutDto.prototype,
  'qrCodeId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: '2026-08-08T18:00:00.000Z' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  ProcessCheckoutDto.prototype,
  'scheduledAt',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'SAVE10' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  ProcessCheckoutDto.prototype,
  'couponCode',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'Extra sauce please' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  ProcessCheckoutDto.prototype,
  'notes',
  void 0,
);
//# sourceMappingURL=checkout.dto.js.map

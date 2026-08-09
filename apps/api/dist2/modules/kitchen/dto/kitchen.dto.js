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
exports.KitchenTicketDto = exports.KitchenTicketItemDto = exports.UpdateTicketStatusDto = void 0;
const swagger_1 = require('@nestjs/swagger');
const class_validator_1 = require('class-validator');
const client_1 = require('@prisma/client');
class UpdateTicketStatusDto {
  status;
  note;
}
exports.UpdateTicketStatusDto = UpdateTicketStatusDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      enum: client_1.OrderStatus,
      description: 'New order status for kitchen ticket',
      example: client_1.OrderStatus.PREPARING,
    }),
    (0, class_validator_1.IsEnum)(client_1.OrderStatus),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  UpdateTicketStatusDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      description: 'Optional kitchen staff note',
      example: 'Started grilling burgers',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  UpdateTicketStatusDto.prototype,
  'note',
  void 0,
);
class KitchenTicketItemDto {
  menuItemId;
  menuItemName;
  quantity;
  selectedOptions;
  notes;
}
exports.KitchenTicketItemDto = KitchenTicketItemDto;
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'item-uuid-1' }), __metadata('design:type', String)],
  KitchenTicketItemDto.prototype,
  'menuItemId',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'Burger Deluxe' }), __metadata('design:type', String)],
  KitchenTicketItemDto.prototype,
  'menuItemName',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 2 }), __metadata('design:type', Number)],
  KitchenTicketItemDto.prototype,
  'quantity',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      example: [{ optionName: 'Extra Cheese', additionalPrice: 1.5 }],
    }),
    __metadata('design:type', Object),
  ],
  KitchenTicketItemDto.prototype,
  'selectedOptions',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: 'No pickles' }),
    __metadata('design:type', Object),
  ],
  KitchenTicketItemDto.prototype,
  'notes',
  void 0,
);
class KitchenTicketDto {
  id;
  orderNumber;
  tenantId;
  branchId;
  status;
  type;
  tableNumber;
  items;
  createdAt;
  elapsedMinutes;
}
exports.KitchenTicketDto = KitchenTicketDto;
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'order-uuid-1' }), __metadata('design:type', String)],
  KitchenTicketDto.prototype,
  'id',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'ORD-20260806-0001' }), __metadata('design:type', String)],
  KitchenTicketDto.prototype,
  'orderNumber',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'tenant-uuid-1' }), __metadata('design:type', String)],
  KitchenTicketDto.prototype,
  'tenantId',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'branch-uuid-1' }), __metadata('design:type', String)],
  KitchenTicketDto.prototype,
  'branchId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      enum: client_1.OrderStatus,
      example: client_1.OrderStatus.PREPARING,
    }),
    __metadata('design:type', String),
  ],
  KitchenTicketDto.prototype,
  'status',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'TAKEAWAY' }), __metadata('design:type', String)],
  KitchenTicketDto.prototype,
  'type',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiPropertyOptional)({ example: 'Table 5' }), __metadata('design:type', Object)],
  KitchenTicketDto.prototype,
  'tableNumber',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ type: [KitchenTicketItemDto] }), __metadata('design:type', Array)],
  KitchenTicketDto.prototype,
  'items',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: '2026-08-06T15:00:00.000Z' }),
    __metadata('design:type', Date),
  ],
  KitchenTicketDto.prototype,
  'createdAt',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 12,
      description: 'Minutes elapsed since order was created',
    }),
    __metadata('design:type', Number),
  ],
  KitchenTicketDto.prototype,
  'elapsedMinutes',
  void 0,
);
//# sourceMappingURL=kitchen.dto.js.map

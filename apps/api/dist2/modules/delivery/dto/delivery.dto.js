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
exports.DeliveryStatusDto = exports.VerifyOtpDto = exports.AssignDriverDto = void 0;
const swagger_1 = require('@nestjs/swagger');
const class_validator_1 = require('class-validator');
class AssignDriverDto {
  driverId;
}
exports.AssignDriverDto = AssignDriverDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      description: 'User UUID of the assigned delivery driver',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  AssignDriverDto.prototype,
  'driverId',
  void 0,
);
class VerifyOtpDto {
  otp;
}
exports.VerifyOtpDto = VerifyOtpDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      description: '6-digit OTP provided by customer upon delivery',
      example: '582910',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.Length)(6, 6, { message: 'OTP must be exactly 6 numeric digits' }),
    __metadata('design:type', String),
  ],
  VerifyOtpDto.prototype,
  'otp',
  void 0,
);
class DeliveryStatusDto {
  orderId;
  orderNumber;
  driverId;
  status;
  deliveryAddress;
  otp;
}
exports.DeliveryStatusDto = DeliveryStatusDto;
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'order-uuid-1' }), __metadata('design:type', String)],
  DeliveryStatusDto.prototype,
  'orderId',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'ORD-20260806-0001' }), __metadata('design:type', String)],
  DeliveryStatusDto.prototype,
  'orderNumber',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'driver-uuid-1' }), __metadata('design:type', String)],
  DeliveryStatusDto.prototype,
  'driverId',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'OUT_FOR_DELIVERY' }), __metadata('design:type', String)],
  DeliveryStatusDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: '123 Main Street, Apt 4B' }),
    __metadata('design:type', Object),
  ],
  DeliveryStatusDto.prototype,
  'deliveryAddress',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiPropertyOptional)({ example: '582910' }), __metadata('design:type', String)],
  DeliveryStatusDto.prototype,
  'otp',
  void 0,
);
//# sourceMappingURL=delivery.dto.js.map

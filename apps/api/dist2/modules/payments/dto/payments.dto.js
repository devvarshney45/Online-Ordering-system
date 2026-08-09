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
exports.PaymentResponseDto =
  exports.StripeWebhookDto =
  exports.ConfirmPaymentDto =
  exports.CreatePaymentIntentDto =
    void 0;
const swagger_1 = require('@nestjs/swagger');
const class_validator_1 = require('class-validator');
class CreatePaymentIntentDto {
  orderId;
  currency;
}
exports.CreatePaymentIntentDto = CreatePaymentIntentDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      description: 'Order UUID to pay for',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreatePaymentIntentDto.prototype,
  'orderId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({
      description: 'Currency code (defaults to USD)',
      example: 'USD',
      default: 'USD',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreatePaymentIntentDto.prototype,
  'currency',
  void 0,
);
class ConfirmPaymentDto {
  paymentIntentId;
  orderId;
}
exports.ConfirmPaymentDto = ConfirmPaymentDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      description: 'Stripe PaymentIntent ID',
      example: 'pi_mock_123456789',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  ConfirmPaymentDto.prototype,
  'paymentIntentId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      description: 'Order UUID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  ConfirmPaymentDto.prototype,
  'orderId',
  void 0,
);
class StripeWebhookDto {
  type;
  data;
}
exports.StripeWebhookDto = StripeWebhookDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      description: 'Webhook event type',
      example: 'payment_intent.succeeded',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  StripeWebhookDto.prototype,
  'type',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ description: 'Webhook payload data object' }),
    __metadata('design:type', Object),
  ],
  StripeWebhookDto.prototype,
  'data',
  void 0,
);
class PaymentResponseDto {
  paymentIntentId;
  clientSecret;
  amount;
  currency;
  status;
  orderId;
}
exports.PaymentResponseDto = PaymentResponseDto;
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'pi_mock_123456789' }), __metadata('design:type', String)],
  PaymentResponseDto.prototype,
  'paymentIntentId',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'pi_mock_123456789_secret_abc123' }),
    __metadata('design:type', String),
  ],
  PaymentResponseDto.prototype,
  'clientSecret',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({
      example: 1100,
      description: 'Amount in smallest currency unit (cents)',
    }),
    __metadata('design:type', Number),
  ],
  PaymentResponseDto.prototype,
  'amount',
  void 0,
);
__decorate(
  [(0, swagger_1.ApiProperty)({ example: 'USD' }), __metadata('design:type', String)],
  PaymentResponseDto.prototype,
  'currency',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: 'requires_payment_method' }),
    __metadata('design:type', String),
  ],
  PaymentResponseDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)({ example: '123e4567-e89b-12d3-a456-426614174000' }),
    __metadata('design:type', String),
  ],
  PaymentResponseDto.prototype,
  'orderId',
  void 0,
);
//# sourceMappingURL=payments.dto.js.map

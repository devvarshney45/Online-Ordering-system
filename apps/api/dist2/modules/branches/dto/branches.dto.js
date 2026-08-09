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
exports.UpdateBranchDto = exports.CreateBranchDto = void 0;
const swagger_1 = require('@nestjs/swagger');
const class_validator_1 = require('class-validator');
const client_1 = require('@prisma/client');
class CreateBranchDto {
  name;
  code;
  address;
  phone;
  openingTime;
  closingTime;
  isOrderingPaused;
  status;
}
exports.CreateBranchDto = CreateBranchDto;
__decorate(
  [
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreateBranchDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreateBranchDto.prototype,
  'code',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata('design:type', String),
  ],
  CreateBranchDto.prototype,
  'address',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateBranchDto.prototype,
  'phone',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: '08:00' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateBranchDto.prototype,
  'openingTime',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: '22:00' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateBranchDto.prototype,
  'closingTime',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Boolean),
  ],
  CreateBranchDto.prototype,
  'isOrderingPaused',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ enum: client_1.RecordStatus }),
    (0, class_validator_1.IsEnum)(client_1.RecordStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  CreateBranchDto.prototype,
  'status',
  void 0,
);
class UpdateBranchDto {
  name;
  code;
  address;
  phone;
  openingTime;
  closingTime;
  isOrderingPaused;
  status;
}
exports.UpdateBranchDto = UpdateBranchDto;
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'code',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'address',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'phone',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: '08:00' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'openingTime',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ example: '22:00' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'closingTime',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', Boolean),
  ],
  UpdateBranchDto.prototype,
  'isOrderingPaused',
  void 0,
);
__decorate(
  [
    (0, swagger_1.ApiPropertyOptional)({ enum: client_1.RecordStatus }),
    (0, class_validator_1.IsEnum)(client_1.RecordStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'status',
  void 0,
);
//# sourceMappingURL=branches.dto.js.map

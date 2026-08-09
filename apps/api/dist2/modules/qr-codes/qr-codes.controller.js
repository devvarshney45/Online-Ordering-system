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
var __param =
  (this && this.__param) ||
  function (paramIndex, decorator) {
    return function (target, key) {
      decorator(target, key, paramIndex);
    };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.QrCodesController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const qr_codes_service_1 = require('./qr-codes.service');
const qr_codes_dto_1 = require('./dto/qr-codes.dto');
let QrCodesController = class QrCodesController {
  qrCodesService;
  constructor(qrCodesService) {
    this.qrCodesService = qrCodesService;
  }
  async create(tenantId, dto) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.qrCodesService.createForBranch(tenantId, dto.branchId, {
      label: dto.label,
      tableNumber: dto.tableNumber,
    });
  }
  async findAll(tenantId) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.qrCodesService.findAllForTenant(tenantId);
  }
  async validate(tenantId, id) {
    if (!tenantId) {
      throw new common_1.BadRequestException('x-tenant-id header is required');
    }
    return this.qrCodesService.validateForOrder(tenantId, id);
  }
};
exports.QrCodesController = QrCodesController;
__decorate(
  [
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a QR code for a branch' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'QR code created successfully' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, qr_codes_dto_1.CreateQrCodeDto]),
    __metadata('design:returntype', Promise),
  ],
  QrCodesController.prototype,
  'create',
  null,
);
__decorate(
  [
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List all QR codes for a tenant' }),
    (0, swagger_1.ApiHeader)({
      name: 'x-tenant-id',
      required: true,
      description: 'Tenant UUID or slug',
    }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  QrCodesController.prototype,
  'findAll',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id/validate'),
    (0, swagger_1.ApiOperation)({ summary: 'Validate a QR code for ordering' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  QrCodesController.prototype,
  'validate',
  null,
);
exports.QrCodesController = QrCodesController = __decorate(
  [
    (0, swagger_1.ApiTags)('QR Codes'),
    (0, common_1.Controller)('qr-codes'),
    __metadata('design:paramtypes', [qr_codes_service_1.QrCodesService]),
  ],
  QrCodesController,
);
//# sourceMappingURL=qr-codes.controller.js.map

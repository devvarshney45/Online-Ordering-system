import { Controller, Get, Post, Body, Headers, Param, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { QrCodesService } from './qr-codes.service';
import { CreateQrCodeDto } from './dto/qr-codes.dto';

@ApiTags('QR Codes')
@Controller('qr-codes')
export class QrCodesController {
  constructor(private readonly qrCodesService: QrCodesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a QR code for a branch' })
  @ApiResponse({ status: 201, description: 'QR code created successfully' })
  async create(@Headers('x-tenant-id') tenantId: string, @Body() dto: CreateQrCodeDto) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.qrCodesService.createForBranch(tenantId, dto.branchId, {
      label: dto.label,
      tableNumber: dto.tableNumber,
    });
  }

  @Get()
  @ApiOperation({ summary: 'List all QR codes for a tenant' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID or slug' })
  async findAll(@Headers('x-tenant-id') tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.qrCodesService.findAllForTenant(tenantId);
  }

  @Get(':id/validate')
  @ApiOperation({ summary: 'Validate a QR code for ordering' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  async validate(@Headers('x-tenant-id') tenantId: string, @Param('id') id: string) {
    if (!tenantId) {
      throw new BadRequestException('x-tenant-id header is required');
    }
    return this.qrCodesService.validateForOrder(tenantId, id);
  }
}

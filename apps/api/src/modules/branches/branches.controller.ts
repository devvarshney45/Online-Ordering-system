import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Branches')
@Controller('branches')
export class BranchesController {
  @Get('tenant/:tenantId')
  @ApiOperation({ summary: 'List branches for a tenant' })
  async getBranches(@Param('tenantId') tenantId: string) {
    return [
      { id: 'br_1', tenantId, name: 'Downtown Branch', isOpen: true },
      { id: 'br_2', tenantId, name: 'Uptown Branch', isOpen: true },
    ];
  }
}

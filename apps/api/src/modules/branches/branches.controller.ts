import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { BranchesService } from './branches.service';
import { CreateBranchDto, UpdateBranchDto } from './dto/branches.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Branches')
@Controller('branches')
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  @Post()
  @Public()
  @ApiOperation({ summary: 'Create a new branch' })
  @ApiResponse({ status: 201, description: 'Branch created successfully' })
  async create(@CurrentUser() user: JwtPayload, @Body() dto: CreateBranchDto) {
    const tenantId = user?.tenantId || 'demo-gourmet';
    return this.branchesService.create(tenantId, dto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all branches for current tenant' })
  async findAll(@CurrentUser() user: JwtPayload) {
    const tenantId = user?.tenantId || 'demo-gourmet';
    return this.branchesService.findAll(tenantId);
  }

  @Get('tenant/:tenantId')
  @Public()
  @ApiOperation({ summary: 'List branches for a specific tenant (public/storefront)' })
  async getBranches(@Param('tenantId') tenantId: string) {
    return this.branchesService.findAll(tenantId || 'demo-gourmet');
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get branch details by ID' })
  async findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    const tenantId = user?.tenantId || 'demo-gourmet';
    return this.branchesService.findOne(tenantId, id);
  }

  @Patch(':id')
  @Public()
  @ApiOperation({ summary: 'Update branch details' })
  async update(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateBranchDto,
  ) {
    const tenantId = user?.tenantId || 'demo-gourmet';
    return this.branchesService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @Public()
  @ApiOperation({ summary: 'Delete a branch' })
  async remove(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    const tenantId = user?.tenantId || 'demo-gourmet';
    return this.branchesService.remove(tenantId, id);
  }
}

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { MenuService } from './menu.service';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  ReorderCategoriesDto,
  CreateMenuItemDto,
  UpdateMenuItemDto,
  QueryMenuItemDto,
  UpdateAvailabilityDto,
  CreateOptionGroupDto,
  UpdateOptionGroupDto,
  CreateOptionDto,
  UpdateOptionDto,
} from './dto/menu.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Menu & Categories')
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  // --- Categories Endpoints ---

  @Post('categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new menu category' })
  @ApiResponse({ status: 201, description: 'Category created' })
  async createCategory(@CurrentUser() user: JwtPayload, @Body() dto: CreateCategoryDto) {
    return this.menuService.createCategory(user.tenantId, dto);
  }

  @Get('categories')
  @ApiOperation({ summary: 'List all menu categories for a tenant' })
  @ApiHeader({
    name: 'x-tenant-id',
    required: false,
    description: 'Tenant UUID for public storefront queries',
  })
  async getCategories(
    @Headers('x-tenant-id') tenantHeader?: string,
    @CurrentUser() user?: JwtPayload,
  ) {
    const tenantId = this.menuService.validateTenantContext(tenantHeader, user?.tenantId);
    return this.menuService.getCategories(tenantId, user?.role);
  }

  @Get('categories/:id')
  @ApiOperation({ summary: 'Get category details by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getCategoryById(
    @Param('id') id: string,
    @Headers('x-tenant-id') tenantHeader?: string,
    @CurrentUser() user?: JwtPayload,
  ) {
    const tenantId = this.menuService.validateTenantContext(tenantHeader, user?.tenantId);
    return this.menuService.getCategoryById(tenantId, id);
  }

  @Patch('categories/reorder')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reorder categories display priority' })
  async reorderCategories(@CurrentUser() user: JwtPayload, @Body() dto: ReorderCategoriesDto) {
    return this.menuService.reorderCategories(user.tenantId, dto);
  }

  @Patch('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update category details' })
  async updateCategory(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.menuService.updateCategory(user.tenantId, id, dto);
  }

  @Delete('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soft-delete a category' })
  async deleteCategory(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.menuService.deleteCategory(user.tenantId, id);
  }

  // --- Menu Items Endpoints ---

  @Post('items')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new menu item' })
  @ApiResponse({ status: 201, description: 'Menu item created' })
  async createMenuItem(@CurrentUser() user: JwtPayload, @Body() dto: CreateMenuItemDto) {
    return this.menuService.createMenuItem(user.tenantId, dto);
  }

  @Get('items')
  @ApiOperation({ summary: 'List menu items with pagination and filtering' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getMenuItems(
    @Query() query: QueryMenuItemDto,
    @Headers('x-tenant-id') tenantHeader?: string,
    @CurrentUser() user?: JwtPayload,
  ) {
    const tenantId = this.menuService.validateTenantContext(tenantHeader, user?.tenantId);
    return this.menuService.getMenuItems(tenantId, query, user?.role);
  }

  @Get('items/:id')
  @ApiOperation({ summary: 'Get menu item by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getMenuItemById(
    @Param('id') id: string,
    @Headers('x-tenant-id') tenantHeader?: string,
    @CurrentUser() user?: JwtPayload,
  ) {
    const tenantId = this.menuService.validateTenantContext(tenantHeader, user?.tenantId);
    return this.menuService.getMenuItemById(tenantId, id);
  }

  @Patch('items/:id/availability')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.TENANT_ADMIN,
    UserRole.BRANCH_MANAGER,
    UserRole.KITCHEN_STAFF,
  )
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle item availability status' })
  async updateAvailability(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateAvailabilityDto,
  ) {
    return this.menuService.updateAvailability(user.tenantId, id, dto.isAvailable);
  }

  @Patch('items/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update menu item details' })
  async updateMenuItem(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateMenuItemDto,
  ) {
    return this.menuService.updateMenuItem(user.tenantId, id, dto);
  }

  @Delete('items/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soft-delete menu item' })
  async deleteMenuItem(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.menuService.deleteMenuItem(user.tenantId, id);
  }

  // --- Option Groups Endpoints ---

  @Post('items/:itemId/option-groups')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create option group for a menu item' })
  async createOptionGroup(
    @CurrentUser() user: JwtPayload,
    @Param('itemId') itemId: string,
    @Body() dto: CreateOptionGroupDto,
  ) {
    return this.menuService.createOptionGroup(user.tenantId, itemId, dto);
  }

  @Patch('option-groups/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update option group' })
  async updateOptionGroup(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateOptionGroupDto,
  ) {
    return this.menuService.updateOptionGroup(user.tenantId, id, dto);
  }

  @Delete('option-groups/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete option group' })
  async deleteOptionGroup(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.menuService.deleteOptionGroup(user.tenantId, id);
  }

  // --- Options Endpoints ---

  @Post('option-groups/:groupId/options')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create option within an option group' })
  async createOption(
    @CurrentUser() user: JwtPayload,
    @Param('groupId') groupId: string,
    @Body() dto: CreateOptionDto,
  ) {
    return this.menuService.createOption(user.tenantId, groupId, dto);
  }

  @Patch('options/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update option' })
  async updateOption(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateOptionDto,
  ) {
    return this.menuService.updateOption(user.tenantId, id, dto);
  }

  @Delete('options/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete option' })
  async deleteOption(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.menuService.deleteOption(user.tenantId, id);
  }
}

import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Menu')
@Controller('menu')
export class MenuController {
  @Get('tenant/:tenantId')
  @ApiOperation({ summary: 'Get menu categories and items for tenant' })
  async getMenu(@Param('tenantId') tenantId: string) {
    return {
      tenantId,
      categories: [
        {
          id: 'cat_1',
          name: 'Burgers & Wraps',
          items: [
            { id: 'itm_1', name: 'Classic Cheeseburger', price: 12.99, isAvailable: true },
            { id: 'itm_2', name: 'Veggie Gourmet Wrap', price: 10.5, isAvailable: true },
          ],
        },
      ],
    };
  }
}

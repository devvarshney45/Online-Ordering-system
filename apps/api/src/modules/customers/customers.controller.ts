import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CustomersService } from './customers.service';

@ApiTags('Customers')
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get customer profile by ID' })
  async getProfile(@Param('id') id: string) {
    return this.customersService.getProfile(id);
  }
}

import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  @ApiOperation({ summary: 'Infrastructure health check endpoint for API, PostgreSQL, and Redis' })
  @ApiResponse({ status: 200, description: 'Service health report' })
  async getHealth() {
    return this.appService.getHealth();
  }
}

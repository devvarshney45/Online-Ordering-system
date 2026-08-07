import { Controller, Get, Header } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';
import { httpMetricsRegistry } from './common/logging.interceptor';

@ApiTags('Health & Monitoring')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  @ApiOperation({ summary: 'Infrastructure health check endpoint for API, PostgreSQL, and Redis' })
  @ApiResponse({ status: 200, description: 'Service health report' })
  async getHealth() {
    return this.appService.getHealth();
  }

  @Get('metrics')
  @Header('Content-Type', 'text/plain; version=0.0.4; charset=utf-8')
  @ApiOperation({ summary: 'Lightweight Prometheus metrics exposition endpoint' })
  getPrometheusMetrics(): string {
    const memory = process.memoryUsage();
    const uptime = process.uptime();
    const cpu = process.cpuUsage();

    let metrics = `# HELP http_requests_total Total number of HTTP requests\n# TYPE http_requests_total counter\nhttp_requests_total ${httpMetricsRegistry.totalRequests}\n\n`;

    metrics += `# HELP http_requests_by_status_total HTTP request count by response status\n# TYPE http_requests_by_status_total counter\n`;
    for (const [status, count] of httpMetricsRegistry.requestsByStatus.entries()) {
      metrics += `http_requests_by_status_total{status="${status}"} ${count}\n`;
    }

    metrics += `\n# HELP http_requests_by_method_total HTTP request count by HTTP method\n# TYPE http_requests_by_method_total counter\n`;
    for (const [method, count] of httpMetricsRegistry.requestsByMethod.entries()) {
      metrics += `http_requests_by_method_total{method="${method}"} ${count}\n`;
    }

    metrics += `\n# HELP process_cpu_user_seconds_total Total user CPU time\n# TYPE process_cpu_user_seconds_total counter\nprocess_cpu_user_seconds_total ${(cpu.user / 1e6).toFixed(4)}\n`;
    metrics += `# HELP process_cpu_system_seconds_total Total system CPU time\n# TYPE process_cpu_system_seconds_total counter\nprocess_cpu_system_seconds_total ${(cpu.system / 1e6).toFixed(4)}\n`;
    metrics += `# HELP process_resident_memory_bytes Resident memory size in bytes\n# TYPE process_resident_memory_bytes gauge\nprocess_resident_memory_bytes ${memory.rss}\n`;
    metrics += `# HELP process_heap_used_bytes Heap used in bytes\n# TYPE process_heap_used_bytes gauge\nprocess_heap_used_bytes ${memory.heapUsed}\n`;
    metrics += `# HELP process_uptime_seconds Process uptime in seconds\n# TYPE process_uptime_seconds gauge\nprocess_uptime_seconds ${Math.floor(uptime)}\n`;

    return metrics;
  }
}

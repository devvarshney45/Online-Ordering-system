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
exports.AppController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const app_service_1 = require('./app.service');
const logging_interceptor_1 = require('./common/logging.interceptor');
let AppController = class AppController {
  appService;
  constructor(appService) {
    this.appService = appService;
  }
  async getHealth() {
    return this.appService.getHealth();
  }
  getPrometheusMetrics() {
    const memory = process.memoryUsage();
    const uptime = process.uptime();
    const cpu = process.cpuUsage();
    let metrics = `# HELP http_requests_total Total number of HTTP requests\n# TYPE http_requests_total counter\nhttp_requests_total ${logging_interceptor_1.httpMetricsRegistry.totalRequests}\n\n`;
    metrics += `# HELP http_requests_by_status_total HTTP request count by response status\n# TYPE http_requests_by_status_total counter\n`;
    for (const [
      status,
      count,
    ] of logging_interceptor_1.httpMetricsRegistry.requestsByStatus.entries()) {
      metrics += `http_requests_by_status_total{status="${status}"} ${count}\n`;
    }
    metrics += `\n# HELP http_requests_by_method_total HTTP request count by HTTP method\n# TYPE http_requests_by_method_total counter\n`;
    for (const [
      method,
      count,
    ] of logging_interceptor_1.httpMetricsRegistry.requestsByMethod.entries()) {
      metrics += `http_requests_by_method_total{method="${method}"} ${count}\n`;
    }
    metrics += `\n# HELP process_cpu_user_seconds_total Total user CPU time\n# TYPE process_cpu_user_seconds_total counter\nprocess_cpu_user_seconds_total ${(cpu.user / 1e6).toFixed(4)}\n`;
    metrics += `# HELP process_cpu_system_seconds_total Total system CPU time\n# TYPE process_cpu_system_seconds_total counter\nprocess_cpu_system_seconds_total ${(cpu.system / 1e6).toFixed(4)}\n`;
    metrics += `# HELP process_resident_memory_bytes Resident memory size in bytes\n# TYPE process_resident_memory_bytes gauge\nprocess_resident_memory_bytes ${memory.rss}\n`;
    metrics += `# HELP process_heap_used_bytes Heap used in bytes\n# TYPE process_heap_used_bytes gauge\nprocess_heap_used_bytes ${memory.heapUsed}\n`;
    metrics += `# HELP process_uptime_seconds Process uptime in seconds\n# TYPE process_uptime_seconds gauge\nprocess_uptime_seconds ${Math.floor(uptime)}\n`;
    return metrics;
  }
};
exports.AppController = AppController;
__decorate(
  [
    (0, common_1.Get)('health'),
    (0, swagger_1.ApiOperation)({
      summary: 'Infrastructure health check endpoint for API, PostgreSQL, and Redis',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Service health report' }),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', Promise),
  ],
  AppController.prototype,
  'getHealth',
  null,
);
__decorate(
  [
    (0, common_1.Get)('metrics'),
    (0, common_1.Header)('Content-Type', 'text/plain; version=0.0.4; charset=utf-8'),
    (0, swagger_1.ApiOperation)({ summary: 'Lightweight Prometheus metrics exposition endpoint' }),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', []),
    __metadata('design:returntype', String),
  ],
  AppController.prototype,
  'getPrometheusMetrics',
  null,
);
exports.AppController = AppController = __decorate(
  [
    (0, swagger_1.ApiTags)('Health & Monitoring'),
    (0, common_1.Controller)(),
    __metadata('design:paramtypes', [app_service_1.AppService]),
  ],
  AppController,
);
//# sourceMappingURL=app.controller.js.map

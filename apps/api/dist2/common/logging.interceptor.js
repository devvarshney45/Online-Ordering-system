"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggingInterceptor = exports.httpMetricsRegistry = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
exports.httpMetricsRegistry = {
    totalRequests: 0,
    requestsByStatus: new Map(),
    requestsByMethod: new Map(),
};
let LoggingInterceptor = class LoggingInterceptor {
    logger = new common_1.Logger('HTTP');
    intercept(context, next) {
        const http = context.switchToHttp();
        const req = http.getRequest();
        const res = http.getResponse();
        const { method, url } = req;
        const now = Date.now();
        exports.httpMetricsRegistry.totalRequests++;
        const currentMethodCount = exports.httpMetricsRegistry.requestsByMethod.get(method) || 0;
        exports.httpMetricsRegistry.requestsByMethod.set(method, currentMethodCount + 1);
        return next.handle().pipe((0, operators_1.tap)(() => {
            const delay = Date.now() - now;
            const statusCode = res.statusCode || 200;
            const statusCount = exports.httpMetricsRegistry.requestsByStatus.get(statusCode) || 0;
            exports.httpMetricsRegistry.requestsByStatus.set(statusCode, statusCount + 1);
            const jsonLog = JSON.stringify({
                timestamp: new Date().toISOString(),
                service: 'online-ordering-api',
                environment: process.env.NODE_ENV || 'development',
                method,
                url,
                statusCode,
                responseTimeMs: delay,
                userAgent: req.headers['user-agent'] || 'unknown',
                ip: req.ip || req.socket.remoteAddress || '127.0.0.1',
            });
            this.logger.log(jsonLog);
        }));
    }
};
exports.LoggingInterceptor = LoggingInterceptor;
exports.LoggingInterceptor = LoggingInterceptor = __decorate([
    (0, common_1.Injectable)()
], LoggingInterceptor);
//# sourceMappingURL=logging.interceptor.js.map
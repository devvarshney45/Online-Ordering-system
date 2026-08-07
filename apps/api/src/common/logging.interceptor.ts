import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

export const httpMetricsRegistry = {
  totalRequests: 0,
  requestsByStatus: new Map<number, number>(),
  requestsByMethod: new Map<string, number>(),
};

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const { method, url } = req;
    const now = Date.now();

    httpMetricsRegistry.totalRequests++;
    const currentMethodCount = httpMetricsRegistry.requestsByMethod.get(method) || 0;
    httpMetricsRegistry.requestsByMethod.set(method, currentMethodCount + 1);

    return next.handle().pipe(
      tap(() => {
        const delay = Date.now() - now;
        const statusCode = res.statusCode || 200;

        const statusCount = httpMetricsRegistry.requestsByStatus.get(statusCode) || 0;
        httpMetricsRegistry.requestsByStatus.set(statusCode, statusCount + 1);

        // Structured JSON log suitable for ELK / Logstash ingestion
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
      }),
    );
  }
}

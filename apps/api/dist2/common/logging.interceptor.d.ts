import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
export declare const httpMetricsRegistry: {
    totalRequests: number;
    requestsByStatus: Map<number, number>;
    requestsByMethod: Map<string, number>;
};
export declare class LoggingInterceptor implements NestInterceptor {
    private readonly logger;
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown>;
}

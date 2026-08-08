import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    getHealth(): Promise<{
        status: string;
        service: string;
        timestamp: string;
        environment: string;
        checks: {
            api: string;
            database: {
                status: string;
                latencyMs?: number;
            };
            redis: {
                status: string;
                latencyMs?: number;
            };
        };
    }>;
    getPrometheusMetrics(): string;
}

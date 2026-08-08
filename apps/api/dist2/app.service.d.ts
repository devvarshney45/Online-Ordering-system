import { PrismaService } from './common/prisma.service';
import { RedisService } from './common/redis.service';
export declare class AppService {
    private readonly prismaService;
    private readonly redisService;
    constructor(prismaService: PrismaService, redisService: RedisService);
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
}

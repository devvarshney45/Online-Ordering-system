"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.environmentSchema = void 0;
exports.validateEnvironment = validateEnvironment;
const zod_1 = require("zod");
exports.environmentSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']).default('development'),
    API_PORT: zod_1.z.coerce.number().default(3001),
    WEB_PORT: zod_1.z.coerce.number().default(3000),
    DATABASE_URL: zod_1.z.string().url('DATABASE_URL must be a valid PostgreSQL connection string'),
    POSTGRES_USER: zod_1.z.string().default('postgres'),
    POSTGRES_PASSWORD: zod_1.z.string().default('postgres_password'),
    POSTGRES_DB: zod_1.z.string().default('restaurant_saas_db'),
    REDIS_HOST: zod_1.z.string().default('localhost'),
    REDIS_PORT: zod_1.z.coerce.number().default(6379),
    JWT_ACCESS_SECRET: zod_1.z.string().min(1, 'JWT_ACCESS_SECRET is required'),
    JWT_REFRESH_SECRET: zod_1.z.string().min(1, 'JWT_REFRESH_SECRET is required'),
});
function validateEnvironment(config) {
    const result = exports.environmentSchema.safeParse(config);
    if (!result.success) {
        console.error('❌ Invalid environment variable configuration:');
        console.error(result.error.format());
        throw new Error('Invalid environment variables configuration.');
    }
    return result.data;
}
//# sourceMappingURL=env.validation.js.map
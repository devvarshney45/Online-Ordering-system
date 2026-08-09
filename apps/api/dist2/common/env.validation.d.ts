import { z } from 'zod';
export declare const environmentSchema: z.ZodObject<
  {
    NODE_ENV: z.ZodDefault<z.ZodEnum<['development', 'production', 'test']>>;
    API_PORT: z.ZodDefault<z.ZodNumber>;
    WEB_PORT: z.ZodDefault<z.ZodNumber>;
    DATABASE_URL: z.ZodString;
    POSTGRES_USER: z.ZodDefault<z.ZodString>;
    POSTGRES_PASSWORD: z.ZodDefault<z.ZodString>;
    POSTGRES_DB: z.ZodDefault<z.ZodString>;
    REDIS_HOST: z.ZodDefault<z.ZodString>;
    REDIS_PORT: z.ZodDefault<z.ZodNumber>;
    JWT_ACCESS_SECRET: z.ZodString;
    JWT_REFRESH_SECRET: z.ZodString;
  },
  'strip',
  z.ZodTypeAny,
  {
    NODE_ENV: 'test' | 'development' | 'production';
    REDIS_HOST: string;
    REDIS_PORT: number;
    API_PORT: number;
    WEB_PORT: number;
    DATABASE_URL: string;
    POSTGRES_USER: string;
    POSTGRES_PASSWORD: string;
    POSTGRES_DB: string;
    JWT_ACCESS_SECRET: string;
    JWT_REFRESH_SECRET: string;
  },
  {
    DATABASE_URL: string;
    JWT_ACCESS_SECRET: string;
    JWT_REFRESH_SECRET: string;
    NODE_ENV?: 'test' | 'development' | 'production' | undefined;
    REDIS_HOST?: string | undefined;
    REDIS_PORT?: number | undefined;
    API_PORT?: number | undefined;
    WEB_PORT?: number | undefined;
    POSTGRES_USER?: string | undefined;
    POSTGRES_PASSWORD?: string | undefined;
    POSTGRES_DB?: string | undefined;
  }
>;
export type EnvironmentConfig = z.infer<typeof environmentSchema>;
export declare function validateEnvironment(config: Record<string, unknown>): EnvironmentConfig;

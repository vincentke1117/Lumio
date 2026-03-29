import { z } from 'zod';

const RuntimeEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().optional(),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
});

const PRODUCTION_REQUIRED_KEYS = ['DATABASE_URL', 'SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'] as const;

export type RuntimeEnv = z.infer<typeof RuntimeEnvSchema>;

let cachedEnv: RuntimeEnv | null = null;

export function getRuntimeEnv(env: NodeJS.ProcessEnv = process.env): RuntimeEnv {
  if (env === process.env && cachedEnv) return cachedEnv;

  const parsed = RuntimeEnvSchema.parse(env);
  if (parsed.NODE_ENV === 'production') {
    const missing = PRODUCTION_REQUIRED_KEYS.filter((key) => !parsed[key]);
    if (missing.length > 0) {
      throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
    }
  }

  if (env === process.env) cachedEnv = parsed;
  return parsed;
}

export function resetRuntimeEnvCacheForTests() {
  cachedEnv = null;
}

import { afterEach, describe, expect, it } from 'vitest';
import { getRuntimeEnv, resetRuntimeEnvCacheForTests } from '../config/runtime.js';

afterEach(() => {
  resetRuntimeEnvCacheForTests();
});

describe('runtime config', () => {
  it('allows missing production secrets in test mode', () => {
    const env = getRuntimeEnv({
      NODE_ENV: 'test',
      PORT: '3001',
    });

    expect(env.NODE_ENV).toBe('test');
    expect(env.PORT).toBe(3001);
    expect(env.REDIS_URL).toBe('redis://localhost:6379');
  });

  it('fails fast when production env vars are missing', () => {
    expect(() =>
      getRuntimeEnv({
        NODE_ENV: 'production',
        REDIS_URL: 'redis://localhost:6379',
      }),
    ).toThrow('Missing required production environment variables');
  });

  it('accepts complete production env vars', () => {
    const env = getRuntimeEnv({
      NODE_ENV: 'production',
      PORT: '4000',
      DATABASE_URL: 'postgresql://lumio:lumio@localhost:5432/lumio',
      REDIS_URL: 'redis://localhost:6379',
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_ANON_KEY: 'anon-key',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
    });

    expect(env.NODE_ENV).toBe('production');
    expect(env.PORT).toBe(4000);
    expect(env.SUPABASE_URL).toBe('https://example.supabase.co');
  });
});

import { describe, it, expect, afterAll } from 'vitest';
import { buildApp } from '../app.js';
import { resetRuntimeEnvCacheForTests } from '../config/runtime.js';

describe('Fastify app', () => {
  it('responds to GET /health', async () => {
    const app = await buildApp();
    const response = await app.inject({ method: 'GET', url: '/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });
    await app.close();
  });
});

describe('Prisma plugin', () => {
  it('mounts prisma client on app instance', async () => {
    const app = await buildApp();
    expect(app.prisma).toBeDefined();
    expect(typeof app.prisma.$disconnect).toBe('function');
    await app.close();
  });
});

describe('Readiness endpoint', () => {
  const originalEnv = {
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };

  afterAll(() => {
    process.env.SUPABASE_URL = originalEnv.SUPABASE_URL;
    process.env.SUPABASE_ANON_KEY = originalEnv.SUPABASE_ANON_KEY;
    process.env.SUPABASE_SERVICE_ROLE_KEY = originalEnv.SUPABASE_SERVICE_ROLE_KEY;
    resetRuntimeEnvCacheForTests();
  });

  it('responds to GET /ready with ready status when checks pass', async () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'anon-key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-key';
    resetRuntimeEnvCacheForTests();

    const app = await buildApp();
    const response = await app.inject({ method: 'GET', url: '/ready' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      status: 'ready',
      checks: {
        database: { ok: true },
        authConfig: { ok: true },
      },
    });
    await app.close();
  });

  it('responds to GET /ready with degraded status when db check fails', async () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'anon-key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-key';
    resetRuntimeEnvCacheForTests();

    const app = await buildApp();
    (app.prisma.$queryRaw as any).mockRejectedValueOnce(new Error('db down'));

    const response = await app.inject({ method: 'GET', url: '/ready' });
    expect(response.statusCode).toBe(503);
    expect(response.json()).toMatchObject({
      status: 'degraded',
      checks: {
        database: { ok: false },
      },
    });
    await app.close();
  });
});

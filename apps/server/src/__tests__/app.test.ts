import { describe, it, expect, afterAll } from 'vitest';
import { buildApp } from '../app.js';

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

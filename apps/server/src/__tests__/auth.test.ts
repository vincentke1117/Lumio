import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../app.js';
import type { FastifyInstance } from 'fastify';

describe('Auth routes', () => {
  let app: FastifyInstance;

  beforeAll(async () => { app = await buildApp(); });
  afterAll(async () => { await app.close(); });

  it('POST /auth/register creates a user and returns token', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: `test-${Date.now()}@example.com`, password: 'Test1234!' },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.token).toBeDefined();
    expect(body.user.email).toBeDefined();
  });

  it('POST /auth/login returns token for valid credentials', async () => {
    const email = `login-${Date.now()}@example.com`;
    await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email, password: 'Test1234!' },
    });
    const res = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email, password: 'Test1234!' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().token).toBeDefined();
  });

  it('POST /auth/login rejects wrong password', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: 'nonexistent@example.com', password: 'wrong' },
    });
    expect(res.statusCode).toBe(401);
  });
});

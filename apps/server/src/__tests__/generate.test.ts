import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../app';
import type { FastifyInstance } from 'fastify';

describe('Generate routes', () => {
  let app: FastifyInstance;
  let token: string;

  beforeAll(async () => {
    app = await buildApp();
    token = app.jwt.sign({ userId: 'user-gen-1' });
  });
  afterAll(async () => { await app.close(); });

  it('POST /api/generate creates a job and returns jobId', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/generate',
      headers: { authorization: `Bearer ${token}` },
      payload: { topic: '牛顿第三定律', subject: 'physics', grade: 'senior_1' },
    });
    expect(res.statusCode).toBe(202);
    const body = res.json();
    expect(body.jobId).toBeDefined();
    expect(body.status).toBe('pending');
  });

  it('POST /api/generate returns 400 for missing topic', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/generate',
      headers: { authorization: `Bearer ${token}` },
      payload: { subject: 'physics', grade: 'senior_1' },
    });
    expect(res.statusCode).toBe(400);
  });

  it('GET /api/generate/:jobId returns 404 for unknown job', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/generate/nonexistent-job',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);
  });

  it('POST /api/generate returns 401 without token', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/generate',
      payload: { topic: 'test', subject: 'physics', grade: 'senior_1' },
    });
    expect(res.statusCode).toBe(401);
  });
});

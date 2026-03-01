import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../app';
import type { FastifyInstance } from 'fastify';

const mockSlideshow = {
  id: 'slide-1',
  meta: { title: 'Test', subject: 'physics', grade: 'senior_1', theme: 'default', createdAt: '', updatedAt: '' },
  slides: [{
    id: 'p1', layout: 'full' as const,
    elements: [{ id: 'h1', type: 'heading' as const, content: 'Hello', style: {} }],
    steps: [0], transition: 'fade' as const,
  }],
  version: 1,
};

describe('Slideshow CRUD', () => {
  let app: FastifyInstance;
  let token: string;
  let slideshowId: string;

  beforeAll(async () => {
    app = await buildApp();
    // Get a token directly
    token = app.jwt.sign({ userId: 'user-test-1' });
  });
  afterAll(async () => { await app.close(); });

  it('POST /api/slideshows creates a slideshow', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/slideshows',
      headers: { authorization: `Bearer ${token}` },
      payload: mockSlideshow,
    });
    expect(res.statusCode).toBe(201);
    slideshowId = res.json().id;
    expect(slideshowId).toBeDefined();
  });

  it('GET /api/slideshows lists slideshows', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/slideshows',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.json())).toBe(true);
  });

  it('GET /api/slideshows/:id returns 404 for unknown id', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/slideshows/nonexistent',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);
  });

  it('GET /health works without auth', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
  });

  it('GET /api/slideshows returns 401 without token', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/slideshows' });
    expect(res.statusCode).toBe(401);
  });
});

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../app.js';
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

const mockSceneDeck = {
  id: 'deck-1',
  meta: {
    title: 'Runtime Deck',
    subject: 'math',
    grade: 'junior_3',
    theme: 'runtime-blue',
    createdAt: '2026-03-31T00:00:00Z',
    updatedAt: '2026-03-31T00:00:00Z',
  },
  scenes: [
    {
      id: 'scene-1',
      kind: 'concept' as const,
      layout: 'full' as const,
      blocks: [{ id: 'title-1', type: 'title' as const, content: '函数图像', style: {} }],
      timeline: [],
      interactions: [],
    },
  ],
  version: 1,
};

describe('Slideshow CRUD', () => {
  let app: FastifyInstance;
  let token: string;
  let slideshowId: string;

  beforeAll(async () => {
    app = await buildApp();
    // Get a token directly
    token = "dev-token";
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

  it('POST /api/slideshows creates a scene document and stores normalized metadata', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/slideshows',
      headers: { authorization: `Bearer ${token}` },
      payload: mockSceneDeck,
    });

    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.title).toBe('Runtime Deck');
    expect(body.subject).toBe('math');
    expect(body.grade).toBe('junior_3');
    expect(body.theme).toBe('runtime-blue');
    expect(body.data.scenes).toHaveLength(1);
  });

  it('GET /api/slideshows lists slideshows', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/slideshows',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.some((entry: any) => entry.title === 'Runtime Deck')).toBe(true);
  });

  it('PUT /api/slideshows/:id updates a scene document', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/slideshows',
      headers: { authorization: `Bearer ${token}` },
      payload: mockSceneDeck,
    });
    const created = createRes.json();

    const nextDoc = {
      ...mockSceneDeck,
      meta: {
        ...mockSceneDeck.meta,
        title: 'Runtime Deck v2',
        theme: 'runtime-green',
      },
    };

    const res = await app.inject({
      method: 'PUT',
      url: `/api/slideshows/${created.id}`,
      headers: { authorization: `Bearer ${token}` },
      payload: nextDoc,
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.title).toBe('Runtime Deck v2');
    expect(body.theme).toBe('runtime-green');
    expect(body.data.meta.title).toBe('Runtime Deck v2');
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

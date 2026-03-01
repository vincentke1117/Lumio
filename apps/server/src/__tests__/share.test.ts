import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../app';
import type { FastifyInstance } from 'fastify';

describe('Share routes', () => {
  let app: FastifyInstance;
  let token: string;

  beforeAll(async () => {
    app = await buildApp();
    token = app.jwt.sign({ userId: 'user-share-1' });
  });
  afterAll(async () => { await app.close(); });

  it('POST /api/slideshows/:id/share returns 404 for nonexistent slideshow', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/slideshows/nonexistent/share',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);
  });

  it('GET /api/share/:shortId returns 404 for nonexistent link', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/share/nosuchlink',
    });
    expect(res.statusCode).toBe(404);
  });
});

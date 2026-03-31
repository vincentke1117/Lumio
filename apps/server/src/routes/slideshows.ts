import type { FastifyInstance } from 'fastify';
import { normalizePresentationDocument } from '../services/presentationDocument.js';

const TABLE = 'Slideshow';

export async function slideshowRoutes(app: FastifyInstance) {
  const auth = { preHandler: [app.authenticate] };
  const getClient = (authorization: string | undefined) => {
    if (authorization === 'Bearer dev-token') return app.supabase;
    const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : '';
    return app.createSupabaseUserClient(token);
  };

  app.get('/api/slideshows', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const client = getClient(request.headers.authorization);
    const { data, error } = await client
      .from(TABLE)
      .select('id,title,subject,grade,theme,version,createdAt,updatedAt')
      .eq('userId', userId)
      .order('updatedAt', { ascending: false });
    if (error) return reply.status(500).send({ error: error.message });
    return data;
  });

  app.get<{ Params: { id: string } }>('/api/slideshows/:id', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const client = getClient(request.headers.authorization);
    const { data, error } = await client
      .from(TABLE)
      .select('*')
      .eq('id', request.params.id)
      .single();
    if (error || !data || data.userId !== userId) return reply.status(404).send({ error: 'Not found' });
    return data;
  });

  app.post('/api/slideshows', auth, async (request, reply) => {
    try {
      const userId = (request.user as any).userId;
      const body = request.body as any;
      const normalized = normalizePresentationDocument(body.data ?? body);
      const client = getClient(request.headers.authorization);

      const { data, error } = await client
        .from(TABLE)
        .insert({
          userId,
          title: normalized.title,
          subject: normalized.subject,
          grade: normalized.grade,
          theme: normalized.theme,
          data: normalized.data as any,
          version: normalized.version,
        })
        .select()
        .single();
      if (error) return reply.status(500).send({ error: error.message });
      return reply.status(201).send(data);
    } catch (err: any) {
      if (err?.name === 'ZodError') return reply.status(400).send({ error: err.message });
      throw err;
    }
  });

  app.put<{ Params: { id: string } }>('/api/slideshows/:id', auth, async (request, reply) => {
    try {
      const userId = (request.user as any).userId;
      const client = getClient(request.headers.authorization);
      const { data: existing } = await client.from(TABLE).select('userId').eq('id', request.params.id).single();
      if (!existing || existing.userId !== userId) return reply.status(404).send({ error: 'Not found' });

      const body = request.body as any;
      const normalized = normalizePresentationDocument(body.data ?? body);

      const { data, error } = await client
        .from(TABLE)
        .update({
          title: normalized.title,
          subject: normalized.subject,
          grade: normalized.grade,
          theme: normalized.theme,
          data: normalized.data as any,
          version: normalized.version,
        })
        .eq('id', request.params.id)
        .select()
        .single();
      if (error) return reply.status(500).send({ error: error.message });
      return data;
    } catch (err: any) {
      if (err?.name === 'ZodError') return reply.status(400).send({ error: err.message });
      throw err;
    }
  });

  app.delete<{ Params: { id: string } }>('/api/slideshows/:id', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const client = getClient(request.headers.authorization);
    const { data: existing } = await client.from(TABLE).select('userId').eq('id', request.params.id).single();
    if (!existing || existing.userId !== userId) return reply.status(404).send({ error: 'Not found' });
    const { error } = await client.from(TABLE).delete().eq('id', request.params.id);
    if (error) return reply.status(500).send({ error: error.message });
    return reply.status(204).send();
  });
}

import type { FastifyInstance } from 'fastify';
import { SlideshowSchema } from '@lumio/shared';

export async function slideshowRoutes(app: FastifyInstance) {
  const auth = { preHandler: [app.authenticate] };

  app.get('/api/slideshows', auth, async (request) => {
    const userId = (request.user as any).userId;
    return app.prisma.slideshow.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, title: true, subject: true, grade: true, theme: true, version: true, createdAt: true, updatedAt: true },
    });
  });

  app.get<{ Params: { id: string } }>('/api/slideshows/:id', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const ss = await app.prisma.slideshow.findUnique({ where: { id: request.params.id } });
    if (!ss || ss.userId !== userId) return reply.status(404).send({ error: 'Not found' });
    return ss;
  });

  app.post('/api/slideshows', auth, async (request, reply) => {
    try {
      const userId = (request.user as any).userId;
      const body = request.body as any;
      const data = SlideshowSchema.parse(body.data ?? body);

      const ss = await app.prisma.slideshow.create({
        data: {
          userId,
          title: data.meta.title,
          subject: data.meta.subject,
          grade: data.meta.grade,
          theme: data.meta.theme,
          data: data as any,
          version: data.version,
        },
      });
      return reply.status(201).send(ss);
    } catch (err: any) {
      if (err?.name === 'ZodError') return reply.status(400).send({ error: err.message });
      throw err;
    }
  });

  app.put<{ Params: { id: string } }>('/api/slideshows/:id', auth, async (request, reply) => {
    try {
      const userId = (request.user as any).userId;
      const existing = await app.prisma.slideshow.findUnique({ where: { id: request.params.id } });
      if (!existing || existing.userId !== userId) return reply.status(404).send({ error: 'Not found' });

      const body = request.body as any;
      const data = SlideshowSchema.parse(body.data ?? body);

      return app.prisma.slideshow.update({
        where: { id: request.params.id },
        data: { title: data.meta.title, subject: data.meta.subject, grade: data.meta.grade, theme: data.meta.theme, data: data as any, version: data.version },
      });
    } catch (err: any) {
      if (err?.name === 'ZodError') return reply.status(400).send({ error: err.message });
      throw err;
    }
  });

  app.delete<{ Params: { id: string } }>('/api/slideshows/:id', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const existing = await app.prisma.slideshow.findUnique({ where: { id: request.params.id } });
    if (!existing || existing.userId !== userId) return reply.status(404).send({ error: 'Not found' });
    await app.prisma.slideshow.delete({ where: { id: request.params.id } });
    return reply.status(204).send();
  });
}

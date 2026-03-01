import type { FastifyInstance } from 'fastify';
import { generateShortId } from '../services/shortId.js';

export async function shareRoutes(app: FastifyInstance) {
  const auth = { preHandler: [app.authenticate] };

  app.post<{ Params: { id: string } }>('/api/slideshows/:id/share', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const ss = await app.prisma.slideshow.findUnique({ where: { id: request.params.id } });
    if (!ss || ss.userId !== userId) return reply.status(404).send({ error: 'Not found' });

    const shortId = generateShortId();
    const link = await app.prisma.shareLink.create({
      data: { shortId, slideshowId: ss.id },
    });

    return { shortId: link.shortId, url: `/s/${link.shortId}` };
  });

  app.get<{ Params: { shortId: string } }>('/api/share/:shortId', async (request, reply) => {
    const link = await app.prisma.shareLink.findUnique({
      where: { shortId: request.params.shortId },
      include: { slideshow: true },
    });
    if (!link) return reply.status(404).send({ error: 'Not found' });
    if (link.expiresAt && link.expiresAt < new Date()) return reply.status(410).send({ error: 'Link expired' });
    return link.slideshow;
  });
}

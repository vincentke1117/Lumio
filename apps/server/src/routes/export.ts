import type { FastifyInstance } from 'fastify';
import { generateOfflineHtml } from '../services/export.js';

export default async function exportRoutes(app: FastifyInstance) {
  app.get(
    '/api/slideshows/:id/export',
    { preHandler: [app.authenticate] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const userId = (request.user as { userId: string }).userId;

      const record = await app.prisma.slideshow.findFirst({
        where: { id, userId },
      });

      if (!record) {
        return reply.status(404).send({ error: 'Slideshow not found' });
      }

      const html = generateOfflineHtml(record.data as Parameters<typeof generateOfflineHtml>[0]);

      // RFC 5987: encode non-ASCII filename
      const asciiName = record.title.replace(/[^\x20-\x7E]/g, '_');
      const encodedName = encodeURIComponent(record.title);

      return reply
        .header('Content-Type', 'text/html; charset=utf-8')
        .header('Content-Disposition', `attachment; filename="${asciiName}.html"; filename*=UTF-8''${encodedName}.html`)
        .send(html);
    }
  );
}

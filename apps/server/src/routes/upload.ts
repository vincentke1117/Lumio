import type { FastifyInstance } from 'fastify';
import { saveFile } from '../services/storage.js';

export async function uploadRoutes(app: FastifyInstance) {
  const auth = { preHandler: [app.authenticate] };

  app.post('/api/upload', { ...auth, config: { rawBody: true } }, async (request, reply) => {
    try {
      const data = await (request as any).file();
      if (!data) return reply.status(400).send({ error: 'No file provided' });

      const userId = request.user.userId;
      const url = await saveFile(data.filename, data.file, userId);
      return { url };
    } catch (err: any) {
      throw err;
    }
  });
}

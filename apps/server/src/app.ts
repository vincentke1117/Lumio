import Fastify from 'fastify';
import cors from '@fastify/cors';
import prismaPlugin from './plugins/prisma.js';
import jwtPlugin from './plugins/jwt.js';
import { authRoutes } from './routes/auth.js';
import { slideshowRoutes } from './routes/slideshows.js';
import { generateRoutes } from './routes/generate.js';
import { uploadRoutes } from './routes/upload.js';
import { shareRoutes } from './routes/share.js';
import exportRoutes from './routes/export.js';

export async function buildApp() {
  const app = Fastify({ logger: false });

  await app.register(cors, { origin: true });
  await app.register(prismaPlugin);
  await app.register(jwtPlugin);

  await app.register(authRoutes);
  await app.register(slideshowRoutes);
  await app.register(generateRoutes);
  await app.register(uploadRoutes);
  await app.register(shareRoutes);
  await app.register(exportRoutes);

  app.get('/health', async () => ({ status: 'ok' }));

  return app;
}

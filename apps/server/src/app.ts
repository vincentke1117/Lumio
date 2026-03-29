import Fastify from 'fastify';
import cors from '@fastify/cors';
import prismaPlugin from './plugins/prisma.js';
import supabasePlugin from './plugins/supabase.js';
import jwtPlugin from './plugins/jwt.js';
import { getRuntimeEnv } from './config/runtime.js';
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
  await app.register(supabasePlugin);
  await app.register(jwtPlugin);

  await app.register(authRoutes);
  await app.register(slideshowRoutes);
  await app.register(generateRoutes);
  await app.register(uploadRoutes);
  await app.register(shareRoutes);
  await app.register(exportRoutes);

  app.get('/health', async () => ({ status: 'ok' }));
  app.get('/ready', async (_request, reply) => {
    const runtimeEnv = getRuntimeEnv();
    const checks = {
      database: { ok: true as boolean, message: 'Connected' },
      authConfig: { ok: true as boolean, message: 'Configured' },
    };

    try {
      if (typeof (app.prisma as any).$queryRaw === 'function') {
        await (app.prisma as any).$queryRaw`SELECT 1`;
      }
    } catch (err: any) {
      checks.database.ok = false;
      checks.database.message = err?.message ?? 'Database unavailable';
    }

    if (!runtimeEnv.SUPABASE_URL || !runtimeEnv.SUPABASE_ANON_KEY || !runtimeEnv.SUPABASE_SERVICE_ROLE_KEY) {
      checks.authConfig.ok = false;
      checks.authConfig.message = 'Supabase credentials are missing';
    }

    const ready = checks.database.ok && checks.authConfig.ok;
    return reply.status(ready ? 200 : 503).send({
      status: ready ? 'ready' : 'degraded',
      checks,
    });
  });

  app.get('/', async () => ({
    name: 'Lumio API',
    version: '0.1.0',
    docs: {
      health: 'GET /health',
      ready: 'GET /ready',
      auth: ['POST /auth/register', 'POST /auth/login'],
      slideshows: ['GET /api/slideshows', 'POST /api/slideshows', 'GET /api/slideshows/:id', 'PUT /api/slideshows/:id', 'DELETE /api/slideshows/:id'],
      generate: ['POST /api/generate', 'GET /api/generate/:jobId'],
      share: ['POST /api/slideshows/:id/share', 'GET /api/share/:shortId'],
      export: 'GET /api/slideshows/:id/export',
    },
  }));

  return app;
}

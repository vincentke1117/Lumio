import fp from 'fastify-plugin';
import { jwtVerify, createRemoteJWKSet } from 'jose';
import type { FastifyRequest, FastifyReply } from 'fastify';

export default fp(async (app) => {
  const DEV_TOKEN = 'dev-token';
  const DEV_USER_ID = 'dev-user-001';
  const isDev = process.env.NODE_ENV !== 'production';

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const authConfig = supabaseUrl
    ? {
        jwks: createRemoteJWKSet(new URL(`${supabaseUrl}/auth/v1/.well-known/jwks.json`)),
        issuer: `${supabaseUrl}/auth/v1`,
      }
    : null;

  app.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;

    if (isDev && authHeader === `Bearer ${DEV_TOKEN}`) {
      request.user = { userId: DEV_USER_ID };
      return;
    }

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
    if (!authConfig) {
      app.log.error('SUPABASE_URL is not configured for JWT verification');
      return reply.status(500).send({ error: 'Auth provider is not configured' });
    }

    const token = authHeader.slice(7);
    try {
      const { payload } = await jwtVerify(token, authConfig.jwks, {
        issuer: authConfig.issuer,
        audience: 'authenticated',
      });
      const userId = payload.sub;
      if (!userId) throw new Error('Missing sub claim');
      request.user = { userId };
    } catch {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
  });
});

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
  interface FastifyRequest {
    user: { userId: string };
  }
}

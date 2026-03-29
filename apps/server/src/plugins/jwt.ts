import fp from 'fastify-plugin';
import { jwtVerify, createRemoteJWKSet } from 'jose';
import type { FastifyRequest, FastifyReply } from 'fastify';

export default fp(async (app) => {
  const DEV_TOKEN = 'dev-token';
  const DEV_USER_ID = 'dev-user-001';
  const isDev = process.env.NODE_ENV !== 'production';

  const supabaseUrl = process.env.SUPABASE_URL!;
  const jwksUri = new URL(`${supabaseUrl}/auth/v1/.well-known/jwks.json`);
  const JWKS = createRemoteJWKSet(jwksUri);
  const issuer = `${supabaseUrl}/auth/v1`;

  app.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;

    if (isDev && authHeader === `Bearer ${DEV_TOKEN}`) {
      request.user = { userId: DEV_USER_ID };
      return;
    }

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const token = authHeader.slice(7);
    try {
      const { payload } = await jwtVerify(token, JWKS, {
        issuer,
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

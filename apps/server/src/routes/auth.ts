import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/register', async (request, reply) => {
    try {
      const body = RegisterSchema.parse(request.body);

      const { data, error } = await app.supabase.auth.admin.createUser({
        email: body.email,
        password: body.password,
        user_metadata: { name: body.name || '' },
        email_confirm: true,
      });

      if (error) {
        if (error.message.includes('already registered') || error.message.includes('already been registered')) {
          return reply.status(409).send({ error: 'User already exists' });
        }
        return reply.status(400).send({ error: error.message });
      }

      // Sign in to get token
      const { data: signInData, error: signInError } = await app.supabaseAnon.auth.signInWithPassword({
        email: body.email,
        password: body.password,
      });

      if (signInError || !signInData.session) {
        return reply.status(201).send({ message: 'User created. Please log in.' });
      }

      return reply.status(201).send({
        token: signInData.session.access_token,
        refreshToken: signInData.session.refresh_token,
        user: {
          id: data.user!.id,
          email: data.user!.email,
          name: body.name || '',
        },
      });
    } catch (err: any) {
      if (err?.name === 'ZodError') return reply.status(400).send({ error: err.message });
      throw err;
    }
  });

  app.post('/auth/login', async (request, reply) => {
    try {
      const body = LoginSchema.parse(request.body);

      const { data, error } = await app.supabaseAnon.auth.signInWithPassword({
        email: body.email,
        password: body.password,
      });

      if (error || !data.session) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      return reply.send({
        token: data.session.access_token,
        refreshToken: data.session.refresh_token,
        user: {
          id: data.user!.id,
          email: data.user!.email,
          name: data.user!.user_metadata?.name || '',
        },
      });
    } catch (err: any) {
      if (err?.name === 'ZodError') return reply.status(400).send({ error: err.message });
      throw err;
    }
  });
}

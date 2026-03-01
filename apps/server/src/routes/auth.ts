import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcrypt';

const RegisterSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().min(10).optional(),
  password: z.string().min(8),
}).refine((d) => d.email || d.phone, { message: 'email or phone required' });

const LoginSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().optional(),
  password: z.string(),
}).refine((d) => d.email || d.phone, { message: 'email or phone required' });

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/register', async (request, reply) => {
    try {
      const body = RegisterSchema.parse(request.body);
      const passwordHash = await bcrypt.hash(body.password, 10);

      const user = await app.prisma.user.create({
        data: { email: body.email, phone: body.phone, passwordHash },
      });

      const token = app.jwt.sign({ userId: user.id });
      return reply.status(201).send({ token, user: { id: user.id, email: user.email, phone: user.phone } });
    } catch (err: any) {
      if (err?.name === 'ZodError') return reply.status(400).send({ error: err.message });
      if (err?.code === 'P2002') return reply.status(409).send({ error: 'User already exists' });
      throw err;
    }
  });

  app.post('/auth/login', async (request, reply) => {
    try {
      const body = LoginSchema.parse(request.body);
      const user = await app.prisma.user.findFirst({
        where: body.email ? { email: body.email } : { phone: body.phone },
      });

      if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      const token = app.jwt.sign({ userId: user.id });
      return reply.send({ token, user: { id: user.id, email: user.email, phone: user.phone } });
    } catch (err: any) {
      if (err?.name === 'ZodError') return reply.status(400).send({ error: err.message });
      throw err;
    }
  });

  app.post('/auth/refresh', { preHandler: [app.authenticate] }, async (request) => {
    const token = app.jwt.sign({ userId: (request.user as any).userId });
    return { token };
  });
}

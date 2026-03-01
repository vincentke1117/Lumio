import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { Queue } from 'bullmq';
import Redis from 'ioredis';

const GenerateRequestSchema = z.object({
  topic: z.string().min(1).max(200),
  subject: z.string(),
  grade: z.string(),
});

let queue: Queue | null = null;

function getQueue() {
  if (!queue) {
    const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', { maxRetriesPerRequest: null });
    queue = new Queue('generate', { connection });
  }
  return queue;
}

export async function generateRoutes(app: FastifyInstance) {
  const auth = { preHandler: [app.authenticate] };

  app.post('/api/generate', auth, async (request, reply) => {
    try {
      const userId = (request.user as any).userId;
      const { topic, subject, grade } = GenerateRequestSchema.parse(request.body);

      const job = await app.prisma.generateJob.create({
        data: { userId, topic, subject, grade, status: 'pending' },
      });

      await getQueue().add('generate', { userId, jobId: job.id, topic, subject, grade });

      return reply.status(202).send({ jobId: job.id, status: 'pending' });
    } catch (err: any) {
      if (err?.name === 'ZodError') return reply.status(400).send({ error: err.message });
      throw err;
    }
  });

  app.get<{ Params: { jobId: string } }>('/api/generate/:jobId', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const job = await app.prisma.generateJob.findUnique({ where: { id: request.params.jobId } });
    if (!job || job.userId !== userId) return reply.status(404).send({ error: 'Not found' });
    return { jobId: job.id, status: job.status, result: job.result, error: job.error };
  });
}

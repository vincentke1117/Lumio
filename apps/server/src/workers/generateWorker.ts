import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { PrismaClient } from '@prisma/client';
import { generateSlideshow } from '../services/generate.js';

const prisma = new PrismaClient();

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export const generateWorker = new Worker(
  'generate',
  async (job) => {
    const { jobId, topic, subject, grade } = job.data;

    await prisma.generateJob.update({ where: { id: jobId }, data: { status: 'processing' } });

    try {
      const slideshow = await generateSlideshow(topic, subject, grade);

      await prisma.generateJob.update({
        where: { id: jobId },
        data: { status: 'completed', result: slideshow as any },
      });
    } catch (err: any) {
      await prisma.generateJob.update({
        where: { id: jobId },
        data: { status: 'failed', error: err.message },
      });
    }
  },
  { connection },
);

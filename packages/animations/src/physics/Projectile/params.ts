import { z } from 'zod';

export const ProjectileParamsSchema = z.object({
  velocity: z.number().min(1).max(50).default(20),
  angle: z.number().min(1).max(89).default(45),
  gravity: z.number().min(1).max(20).default(9.8),
  color: z.string().default('#ff6b6b'),
});

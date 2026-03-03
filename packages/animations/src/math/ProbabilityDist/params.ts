import { z } from 'zod';

export const ProbabilityDistParamsSchema = z.object({
  type: z.enum(['normal', 'uniform']).default('normal'),
  mean: z.number().default(0),
  stdDev: z.number().min(0.1).max(5).default(1),
  color: z.string().default('#4a9eff'),
});

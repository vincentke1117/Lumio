import { z } from 'zod';

export const ForceVectorParamsSchema = z.object({
  f1x: z.number().min(-10).max(10).default(3),
  f1y: z.number().min(-10).max(10).default(4),
  f2x: z.number().min(-10).max(10).default(2),
  f2y: z.number().min(-10).max(10).default(-1),
});

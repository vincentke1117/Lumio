import { z } from 'zod';

export const VectorOperationParamsSchema = z.object({
  v1x: z.number().min(-5).max(5).default(3),
  v1y: z.number().min(-5).max(5).default(2),
  v2x: z.number().min(-5).max(5).default(1),
  v2y: z.number().min(-5).max(5).default(-1),
  operation: z.enum(['add', 'subtract']).default('add'),
});

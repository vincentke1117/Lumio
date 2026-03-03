import { z } from 'zod';

export const DerivativeTangentParamsSchema = z.object({
  expression: z.string().default('x * x'),
  x0: z.number().default(1),
  xMin: z.number().default(-3),
  xMax: z.number().default(3),
  color: z.string().default('#4a9eff'),
});

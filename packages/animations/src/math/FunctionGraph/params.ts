import { z } from 'zod';

export const FunctionGraphParamsSchema = z.object({
  expression: z.string().default('Math.sin(x)'),
  xMin: z.number().default(-6.28),
  xMax: z.number().default(6.28),
  color: z.string().default('#4a9eff'),
});

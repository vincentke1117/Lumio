import { z } from 'zod';

export const GeometryTransformParamsSchema = z.object({
  type: z.enum(['rotate', 'scale', 'translate', 'reflect']).default('rotate'),
  value: z.number().default(45),
});

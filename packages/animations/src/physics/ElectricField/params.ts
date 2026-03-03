import { z } from 'zod';

export const ElectricFieldParamsSchema = z.object({
  charge1: z.number().min(-5).max(5).default(1),
  charge2: z.number().min(-5).max(5).default(-1),
  distance: z.number().min(1).max(8).default(4),
});

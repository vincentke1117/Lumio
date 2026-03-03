import { z } from 'zod';

export const ElectrolysisParamsSchema = z.object({
  voltage: z.number().min(1).max(12).default(3),
  electrolyte: z.enum(['NaCl', 'CuSO4', 'H2SO4']).default('CuSO4'),
});

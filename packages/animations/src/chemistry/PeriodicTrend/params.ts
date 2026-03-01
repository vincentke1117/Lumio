import { z } from 'zod';

export const PeriodicTrendParamsSchema = z.object({
  property: z.enum(['electronegativity', 'atomic_radius', 'ionization_energy']).default('electronegativity'),
  period: z.number().min(1).max(3).default(2),
});

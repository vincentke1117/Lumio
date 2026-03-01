import { z } from 'zod';

export const SimpleHarmonicParamsSchema = z.object({
  amplitude: z.number().min(1).max(200).default(40),
  frequency: z.number().min(0.1).max(10).default(1),
  damping: z.number().min(0).max(1).default(0),
  showTrail: z.boolean().default(true),
  color: z.string().default('#4a9eff'),
});

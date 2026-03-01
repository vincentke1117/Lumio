import { z } from 'zod';

export const WaveFormParamsSchema = z.object({
  amplitude: z.number().min(1).max(100).default(30),
  wavelength: z.number().min(50).max(400).default(120),
  speed: z.number().min(0.1).max(5).default(1),
  color: z.string().default('#4a9eff'),
});

import { z } from 'zod';

export const ChemReactionParamsSchema = z.object({
  reactants: z.string().default('H₂ + Cl₂'),
  products: z.string().default('2HCl'),
  condition: z.string().default('光照'),
  speed: z.number().min(0.5).max(3).default(1),
});

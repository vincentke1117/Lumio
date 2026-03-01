import { z } from 'zod';

export const Molecule3DParamsSchema = z.object({
  molecule: z.enum(['H2O', 'CO2', 'CH4', 'NH3', 'NaCl']).default('H2O'),
});

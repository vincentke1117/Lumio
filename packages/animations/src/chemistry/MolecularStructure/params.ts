import { z } from 'zod';

export const MolecularStructureParamsSchema = z.object({
  formula: z.enum(['H2O', 'CO2', 'CH4', 'NH3', 'C6H6', 'HCl']).default('H2O'),
});

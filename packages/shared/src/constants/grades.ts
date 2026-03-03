export const GRADES = [
  'primary',
  'junior_1',
  'junior_2',
  'junior_3',
  'senior_1',
  'senior_2',
  'senior_3',
  'general',
] as const;
export type Grade = (typeof GRADES)[number];

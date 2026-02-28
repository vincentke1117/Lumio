export const SUBJECTS = [
  'physics',
  'math',
  'chemistry',
  'biology',
  'geography',
  'history',
] as const;
export type Subject = (typeof SUBJECTS)[number];

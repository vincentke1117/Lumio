import { z } from 'zod';
import { SUBJECTS, GRADES, LAYOUTS, TRANSITIONS } from '../constants/index.js';
import { SlideElementSchema } from './elements.js';

export const SlideshowMetaSchema = z.object({
  title: z.string().min(1),
  subject: z.enum(SUBJECTS),
  grade: z.enum(GRADES),
  theme: z.string().default('default'),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const SlideSchema = z.object({
  id: z.string(),
  layout: z.enum(LAYOUTS),
  elements: z.array(SlideElementSchema),
  steps: z.array(z.number()),
  transition: z.enum(TRANSITIONS),
  speakerNotes: z.string().optional(),
});

export const SlideshowSchema = z.object({
  id: z.string(),
  meta: SlideshowMetaSchema,
  slides: z.array(SlideSchema),
  version: z.number().int().positive(),
});

export type SlideshowMeta = z.infer<typeof SlideshowMetaSchema>;
export type Slide = z.infer<typeof SlideSchema>;
export type Slideshow = z.infer<typeof SlideshowSchema>;

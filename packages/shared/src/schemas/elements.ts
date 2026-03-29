import { z } from 'zod';
import { RENDERERS } from '../constants/index.js';

const BaseElementSchema = z.object({
  id: z.string(),
});

export const HeadingElementSchema = BaseElementSchema.extend({
  type: z.literal('heading'),
  content: z.string(),
  style: z
    .object({
      fontSize: z.number().optional(),
      fontWeight: z.string().optional(),
      color: z.string().optional(),
      textAlign: z.enum(['left', 'center', 'right']).optional(),
    })
    .default({}),
});

export const TextElementSchema = BaseElementSchema.extend({
  type: z.literal('text'),
  content: z.string(),
  style: z
    .object({
      fontSize: z.number().optional(),
      color: z.string().optional(),
      lineHeight: z.number().optional(),
    })
    .default({}),
});

export const ImageElementSchema = BaseElementSchema.extend({
  type: z.literal('image'),
  src: z.string(),
  alt: z.string().default(''),
  style: z
    .object({
      width: z.union([z.number(), z.string()]).optional(),
      height: z.union([z.number(), z.string()]).optional(),
      objectFit: z.enum(['cover', 'contain', 'fill']).optional(),
    })
    .default({}),
});

export const AnimationElementSchema = BaseElementSchema.extend({
  type: z.literal('animation'),
  component: z.string(),
  renderer: z.enum(RENDERERS),
  params: z.record(z.union([z.number(), z.string(), z.boolean()])),
  interactive: z.boolean().default(false),
});

export const FormulaElementSchema = BaseElementSchema.extend({
  type: z.literal('formula'),
  latex: z.string(),
  displayMode: z.boolean().default(true),
});

export const CodeElementSchema = BaseElementSchema.extend({
  type: z.literal('code'),
  code: z.string(),
  language: z.string().default('javascript'),
});

export const SlideElementSchema = z.discriminatedUnion('type', [
  HeadingElementSchema,
  TextElementSchema,
  ImageElementSchema,
  AnimationElementSchema,
  FormulaElementSchema,
  CodeElementSchema,
]);

export type HeadingElement = z.infer<typeof HeadingElementSchema>;
export type TextElement = z.infer<typeof TextElementSchema>;
export type ImageElement = z.infer<typeof ImageElementSchema>;
export type AnimationElement = z.infer<typeof AnimationElementSchema>;
export type FormulaElement = z.infer<typeof FormulaElementSchema>;
export type CodeElement = z.infer<typeof CodeElementSchema>;
export type SlideElement = z.infer<typeof SlideElementSchema>;

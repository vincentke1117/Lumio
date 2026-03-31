import { z } from 'zod';
import { LAYOUTS, RENDERERS, TRANSITIONS } from '../constants/index.js';
import { SlideshowMetaSchema } from './slideshow.js';

const PrimitiveValueSchema = z.union([z.string(), z.number(), z.boolean(), z.null()]);

const SceneBlockStyleSchema = z
  .object({
    x: z.number().optional(),
    y: z.number().optional(),
    width: z.union([z.number(), z.string()]).optional(),
    height: z.union([z.number(), z.string()]).optional(),
    rotate: z.number().optional(),
    zIndex: z.number().int().optional(),
    opacity: z.number().min(0).max(1).optional(),
    hidden: z.boolean().optional(),
    locked: z.boolean().optional(),
    fontSize: z.number().optional(),
    fontWeight: z.string().optional(),
    color: z.string().optional(),
    textAlign: z.enum(['left', 'center', 'right']).optional(),
    lineHeight: z.number().optional(),
    letterSpacing: z.number().optional(),
    backgroundColor: z.string().optional(),
    borderColor: z.string().optional(),
    borderWidth: z.number().optional(),
    borderRadius: z.number().optional(),
    padding: z.number().optional(),
    objectFit: z.enum(['cover', 'contain', 'fill']).optional(),
  })
  .passthrough()
  .default({});

const BaseBlockSchema = z.object({
  id: z.string(),
  style: SceneBlockStyleSchema,
  styleToken: z.string().optional(),
  behavior: z.record(z.unknown()).optional(),
  constraints: z.array(z.record(z.unknown())).optional(),
});

const TitleBlockSchema = BaseBlockSchema.extend({
  type: z.literal('title'),
  content: z.string(),
});

const ParagraphBlockSchema = BaseBlockSchema.extend({
  type: z.literal('paragraph'),
  content: z.string(),
});

const AnnotationBlockSchema = BaseBlockSchema.extend({
  type: z.literal('annotation'),
  content: z.string(),
});

const CalloutBlockSchema = BaseBlockSchema.extend({
  type: z.literal('callout'),
  content: z.string(),
});

const CodeBlockSchema = BaseBlockSchema.extend({
  type: z.literal('code'),
  content: z.string(),
});

const BulletsBlockSchema = BaseBlockSchema.extend({
  type: z.literal('bullets'),
  items: z.array(z.string()).min(1),
});

const FigureBlockSchema = BaseBlockSchema.extend({
  type: z.literal('figure'),
  content: z
    .object({
      src: z.string().optional(),
      alt: z.string().optional(),
      caption: z.string().optional(),
    })
    .passthrough(),
});

const EquationBlockSchema = BaseBlockSchema.extend({
  type: z.literal('equation'),
  latex: z.string(),
  displayMode: z.boolean().default(true),
});

const AnimationBlockSchema = BaseBlockSchema.extend({
  type: z.literal('animation'),
  component: z.string(),
  renderer: z.enum(RENDERERS),
  params: z.record(PrimitiveValueSchema),
  interactive: z.boolean().default(false),
});

const ControlBlockSchema = BaseBlockSchema.extend({
  type: z.literal('control'),
  controlType: z.enum(['slider', 'toggle', 'button']),
  label: z.string(),
  valueKey: z.string(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
  defaultValue: PrimitiveValueSchema.optional(),
  options: z
    .array(
      z.object({
        label: z.string(),
        value: PrimitiveValueSchema,
      }),
    )
    .optional(),
});

export const SceneBlockSchema = z.union([
  TitleBlockSchema,
  ParagraphBlockSchema,
  AnnotationBlockSchema,
  CalloutBlockSchema,
  CodeBlockSchema,
  BulletsBlockSchema,
  FigureBlockSchema,
  EquationBlockSchema,
  AnimationBlockSchema,
  ControlBlockSchema,
]);

const ShowActionSchema = z.object({
  type: z.literal('show'),
  target: z.string().min(1),
});

const HideActionSchema = z.object({
  type: z.literal('hide'),
  target: z.string().min(1),
});

const HighlightActionSchema = z.object({
  type: z.literal('highlight'),
  target: z.string().min(1),
});

const SetControlActionSchema = z
  .object({
    type: z.literal('set-control'),
    key: z.string().min(1),
    value: PrimitiveValueSchema.optional(),
    valueFrom: z.string().optional(),
  })
  .refine((value) => value.value !== undefined || value.valueFrom !== undefined, {
    message: 'set-control requires value or valueFrom',
    path: ['value'],
  });

const SetAnimationStateActionSchema = z
  .object({
    type: z.literal('set-animation-state'),
    target: z.string().min(1),
    state: z.string().min(1),
    value: PrimitiveValueSchema.optional(),
    valueFrom: z.string().optional(),
  })
  .refine((value) => value.value !== undefined || value.valueFrom !== undefined, {
    message: 'set-animation-state requires value or valueFrom',
    path: ['value'],
  });

export const RuntimeActionSchema = z.union([
  ShowActionSchema,
  HideActionSchema,
  HighlightActionSchema,
  SetControlActionSchema,
  SetAnimationStateActionSchema,
]);

export const InteractionTriggerSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('step-enter'),
    stepId: z.string().min(1),
  }),
  z.object({
    type: z.literal('hover'),
    source: z.string().min(1),
  }),
  z.object({
    type: z.literal('click'),
    source: z.string().min(1),
  }),
  z.object({
    type: z.literal('control-change'),
    source: z.string().min(1),
    valueKey: z.string().optional(),
  }),
]);

export const TimelineStepSchema = z.object({
  id: z.string(),
  label: z.string().optional(),
  actions: z.array(RuntimeActionSchema).default([]),
});

export const InteractionRuleSchema = z.object({
  id: z.string(),
  trigger: InteractionTriggerSchema,
  effects: z.array(RuntimeActionSchema).min(1),
});

export const RuntimeStateDefaultsSchema = z.object({
  visible: z.array(z.string()).default([]),
  highlighted: z.array(z.string()).default([]),
  controls: z.record(PrimitiveValueSchema).default({}),
});

export const PresenterNoteSchema = z.object({
  id: z.string().optional(),
  content: z.string(),
});

export const SceneSchema = z.object({
  id: z.string(),
  kind: z.enum(['concept', 'diagram', 'formula', 'simulation', 'quiz', 'summary', 'legacy-slide']),
  layout: z.enum(LAYOUTS),
  blocks: z.array(SceneBlockSchema),
  timeline: z.array(TimelineStepSchema).default([]),
  interactions: z.array(InteractionRuleSchema).default([]),
  stateDefaults: RuntimeStateDefaultsSchema.optional(),
  notes: z.array(PresenterNoteSchema).optional(),
  transition: z.enum(TRANSITIONS).optional(),
});

export const SceneDeckSchema = z.object({
  id: z.string(),
  meta: SlideshowMetaSchema,
  scenes: z.array(SceneSchema),
  version: z.number().int().positive(),
});

export type PrimitiveValue = z.infer<typeof PrimitiveValueSchema>;
export type SceneBlock = z.infer<typeof SceneBlockSchema>;
export type RuntimeAction = z.infer<typeof RuntimeActionSchema>;
export type InteractionTrigger = z.infer<typeof InteractionTriggerSchema>;
export type TimelineStep = z.infer<typeof TimelineStepSchema>;
export type InteractionRule = z.infer<typeof InteractionRuleSchema>;
export type RuntimeStateDefaults = z.infer<typeof RuntimeStateDefaultsSchema>;
export type PresenterNote = z.infer<typeof PresenterNoteSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type SceneDeck = z.infer<typeof SceneDeckSchema>;

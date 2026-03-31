import {
  GRADES,
  SUBJECTS,
  PresentationDocumentSchema,
  isLegacySlideshowDocument,
  isSceneDeckDocument,
  type Grade,
  type PresentationDocument,
  type Scene,
  type SceneBlock,
  type SceneDeck,
  type Slide,
  type SlideElement,
  type Slideshow,
  type Subject,
  type Transition,
} from '@lumio/shared';

type RecordLike = Record<string, unknown>;
type LegacyTextStyle = {
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  lineHeight?: number;
};

function isRecordLike(value: unknown): value is RecordLike {
  return typeof value === 'object' && value !== null;
}

function pickEnumValue<T extends string>(value: unknown, candidates: readonly T[], fallback: T): T {
  if (typeof value === 'string' && candidates.includes(value as T)) {
    return value as T;
  }
  return fallback;
}

function toIsoTime(value: unknown): string {
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return new Date().toISOString();
}

function normalizePresentationPayload(payload: unknown): unknown {
  if (isRecordLike(payload) && 'data' in payload) {
    return payload.data;
  }
  return payload;
}

function fallbackRowToLegacySlideshow(payload: RecordLike): Slideshow {
  return {
    id: typeof payload.id === 'string' ? payload.id : 'unknown-slideshow',
    version: typeof payload.version === 'number' ? payload.version : 1,
    meta: {
      title: typeof payload.title === 'string' ? payload.title : '未命名课件',
      subject: pickEnumValue(payload.subject, SUBJECTS, 'physics' as Subject),
      grade: pickEnumValue(payload.grade, GRADES, 'senior_1' as Grade),
      theme: typeof payload.theme === 'string' ? payload.theme : 'default',
      createdAt: toIsoTime(payload.createdAt),
      updatedAt: toIsoTime(payload.updatedAt),
    },
    slides: [],
  };
}

function extractTextStyle(block: SceneBlock): LegacyTextStyle {
  if (!('style' in block)) {
    return {};
  }
  const style = block.style;
  return {
    fontSize: typeof style.fontSize === 'number' ? style.fontSize : undefined,
    fontWeight: typeof style.fontWeight === 'string' ? style.fontWeight : undefined,
    color: typeof style.color === 'string' ? style.color : undefined,
    textAlign: style.textAlign,
    lineHeight: typeof style.lineHeight === 'number' ? style.lineHeight : undefined,
  };
}

function blockToLegacyElements(block: SceneBlock): SlideElement[] {
  switch (block.type) {
    case 'title':
      return [
        {
          id: block.id,
          type: 'heading',
          content: block.content,
          style: extractTextStyle(block),
        },
      ];
    case 'paragraph':
    case 'annotation':
    case 'callout':
      return [
        {
          id: block.id,
          type: 'text',
          content: block.content,
          style: extractTextStyle(block),
        },
      ];
    case 'bullets':
      return [
        {
          id: block.id,
          type: 'text',
          content: block.items.map((item) => `• ${item}`).join('\n'),
          style: extractTextStyle(block),
        },
      ];
    case 'figure':
      if (typeof block.content.src === 'string' && block.content.src.length > 0) {
        return [
          {
            id: block.id,
            type: 'image',
            src: block.content.src,
            alt: block.content.alt ?? '',
            style: {
              width: block.style.width,
              height: block.style.height,
              objectFit: block.style.objectFit,
            },
          },
        ];
      }
      return [
        {
          id: block.id,
          type: 'text',
          content: block.content.caption ?? block.content.alt ?? '图片占位',
          style: extractTextStyle(block),
        },
      ];
    case 'equation':
      return [
        {
          id: block.id,
          type: 'formula',
          latex: block.latex,
          displayMode: block.displayMode,
        },
      ];
    case 'code':
      return [
        {
          id: block.id,
          type: 'code',
          code: block.content,
          language:
            typeof block.behavior?.language === 'string' ? (block.behavior.language as string) : 'text',
        },
      ];
    case 'animation':
      const sanitizedParams = Object.fromEntries(
        Object.entries(block.params).filter(([, value]) => value !== null),
      ) as Record<string, string | number | boolean>;
      return [
        {
          id: block.id,
          type: 'animation',
          component: block.component,
          renderer: block.renderer,
          params: sanitizedParams,
          interactive: block.interactive,
        },
      ];
    case 'control':
      return [
        {
          id: `${block.id}-control-note`,
          type: 'text',
          content: `[交互控件] ${block.label}`,
          style: {
            fontSize: 14,
            color: '#64748b',
          },
        },
      ];
    default: {
      const exhaustive: never = block;
      throw new Error(`Unsupported scene block: ${JSON.stringify(exhaustive)}`);
    }
  }
}

function sceneToSlide(scene: Scene): Slide {
  const steps = scene.timeline.length > 0 ? scene.timeline.map((_, index) => index) : [0];
  const transition = (scene.transition ?? 'fade') as Transition;
  const speakerNotes =
    scene.notes?.map((note) => note.content).filter((content) => content.length > 0).join('\n') || undefined;

  return {
    id: scene.id,
    layout: scene.layout,
    elements: scene.blocks.flatMap((block) => blockToLegacyElements(block)),
    steps,
    transition,
    speakerNotes,
  };
}

export function sceneDeckToLegacySlideshow(document: SceneDeck): Slideshow {
  return {
    id: document.id,
    version: document.version,
    meta: document.meta,
    slides: document.scenes.map((scene) => sceneToSlide(scene)),
  };
}

export function extractPresentationDocument(payload: unknown): PresentationDocument {
  const candidate = normalizePresentationPayload(payload);
  const parsed = PresentationDocumentSchema.safeParse(candidate);
  if (parsed.success) {
    return parsed.data;
  }

  if (isRecordLike(payload)) {
    return fallbackRowToLegacySlideshow(payload);
  }

  throw parsed.error;
}

export function toEditorSlideshow(document: PresentationDocument): Slideshow {
  if (isLegacySlideshowDocument(document)) {
    return document;
  }
  if (isSceneDeckDocument(document)) {
    return sceneDeckToLegacySlideshow(document);
  }
  return sceneDeckToLegacySlideshow(document as SceneDeck);
}

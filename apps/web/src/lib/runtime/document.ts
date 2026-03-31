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

function sanitizeAnimationParams(params: Record<string, string | number | boolean | null>): Record<string, string | number | boolean> {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== null)) as Record<
    string,
    string | number | boolean
  >;
}

function isControlPlaceholderElement(element: SlideElement): boolean {
  return element.type === 'text' && element.id.endsWith('-control-note') && element.content.startsWith('[交互控件]');
}

function elementToSceneBlock(element: SlideElement): SceneBlock {
  switch (element.type) {
    case 'heading':
      return {
        id: element.id,
        type: 'title',
        content: element.content,
        style: element.style,
      };
    case 'text':
      return {
        id: element.id,
        type: 'paragraph',
        content: element.content,
        style: element.style,
      };
    case 'image':
      return {
        id: element.id,
        type: 'figure',
        content: {
          src: element.src,
          alt: element.alt,
        },
        style: element.style,
      };
    case 'animation':
      return {
        id: element.id,
        type: 'animation',
        component: element.component,
        renderer: element.renderer,
        params: sanitizeAnimationParams(element.params as Record<string, string | number | boolean | null>),
        interactive: element.interactive,
        style: {},
      };
    case 'formula':
      return {
        id: element.id,
        type: 'equation',
        latex: element.latex,
        displayMode: element.displayMode,
        style: {},
      };
    case 'code':
      return {
        id: element.id,
        type: 'code',
        content: element.code,
        style: {},
        behavior: {
          language: element.language,
        },
      };
    default: {
      const exhaustive: never = element;
      throw new Error(`Unsupported element for scene conversion: ${JSON.stringify(exhaustive)}`);
    }
  }
}

function mergeDerivedBlock(baseBlock: SceneBlock | undefined, derivedBlock: SceneBlock): SceneBlock {
  if (!baseBlock) {
    return derivedBlock;
  }

  if (baseBlock.type === 'animation' && derivedBlock.type === 'animation') {
    return {
      ...baseBlock,
      ...derivedBlock,
      params: { ...baseBlock.params, ...derivedBlock.params },
    };
  }

  if (baseBlock.type === 'figure' && derivedBlock.type === 'figure') {
    return {
      ...baseBlock,
      ...derivedBlock,
      content: { ...baseBlock.content, ...derivedBlock.content },
    };
  }

  if (baseBlock.type === 'code' && derivedBlock.type === 'code') {
    return {
      ...baseBlock,
      ...derivedBlock,
      behavior: { ...baseBlock.behavior, ...derivedBlock.behavior },
    };
  }

  if (
    (baseBlock.type === 'paragraph' || baseBlock.type === 'annotation' || baseBlock.type === 'callout') &&
    (derivedBlock.type === 'paragraph' || derivedBlock.type === 'title')
  ) {
    return {
      ...baseBlock,
      content: derivedBlock.type === 'title' ? derivedBlock.content : derivedBlock.content,
      style: derivedBlock.style,
    };
  }

  if (baseBlock.type === 'title' && (derivedBlock.type === 'title' || derivedBlock.type === 'paragraph')) {
    return {
      ...baseBlock,
      content: derivedBlock.content,
      style: derivedBlock.style,
    };
  }

  if (baseBlock.type === 'bullets' && derivedBlock.type === 'paragraph') {
    const items = derivedBlock.content
      .split('\n')
      .map((line) => line.replace(/^\s*[•\-]\s*/, '').trim())
      .filter((line) => line.length > 0);
    return {
      ...baseBlock,
      items: items.length > 0 ? items : baseBlock.items,
      style: derivedBlock.style,
    };
  }

  return {
    ...derivedBlock,
  };
}

function notesFromSpeakerNotes(speakerNotes: string | undefined, baseScene: Scene | undefined) {
  if (!speakerNotes || speakerNotes.trim().length === 0) {
    return baseScene?.notes;
  }

  return speakerNotes
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((content, index) => ({
      id: baseScene?.notes?.[index]?.id ?? `${baseScene?.id ?? 'scene'}-note-${index + 1}`,
      content,
    }));
}

function mergeSlideIntoScene(slide: Slide, baseScene: Scene | undefined): Scene {
  const convertedBlocks = slide.elements
    .filter((element) => !isControlPlaceholderElement(element))
    .map((element) => elementToSceneBlock(element));
  const baseMap = new Map((baseScene?.blocks ?? []).map((block) => [block.id, block]));

  const mergedConvertedBlocks = convertedBlocks.map((block) => mergeDerivedBlock(baseMap.get(block.id), block));
  const preservedControlBlocks = (baseScene?.blocks ?? []).filter((block) => block.type === 'control');
  const blocks = [...mergedConvertedBlocks, ...preservedControlBlocks];

  const existingIds = new Set(blocks.map((block) => block.id));
  const visibleIds = baseScene?.stateDefaults?.visible?.filter((id) => existingIds.has(id)) ?? [];
  for (const id of existingIds) {
    if (!visibleIds.includes(id)) {
      visibleIds.push(id);
    }
  }

  const highlightedIds = baseScene?.stateDefaults?.highlighted?.filter((id) => existingIds.has(id)) ?? [];

  return {
    id: slide.id,
    kind: baseScene?.kind ?? 'legacy-slide',
    layout: slide.layout,
    blocks,
    timeline: baseScene?.timeline ?? [],
    interactions: baseScene?.interactions ?? [],
    stateDefaults:
      visibleIds.length > 0 || highlightedIds.length > 0 || baseScene?.stateDefaults?.controls
        ? {
            visible: visibleIds,
            highlighted: highlightedIds,
            controls: baseScene?.stateDefaults?.controls ?? {},
          }
        : undefined,
    notes: notesFromSpeakerNotes(slide.speakerNotes, baseScene),
    transition: slide.transition,
  };
}

function createSceneFromSlide(slide: Slide): Scene {
  return {
    id: slide.id,
    kind: 'legacy-slide',
    layout: slide.layout,
    blocks: slide.elements
      .filter((element) => !isControlPlaceholderElement(element))
      .map((element) => elementToSceneBlock(element)),
    timeline: [],
    interactions: [],
    notes: notesFromSpeakerNotes(slide.speakerNotes, undefined),
    transition: slide.transition,
  };
}

export function mergeSlideshowIntoSceneDeck(slideshow: Slideshow, document: SceneDeck): SceneDeck {
  const sceneById = new Map(document.scenes.map((scene) => [scene.id, scene]));

  const mergedScenes = slideshow.slides.map((slide, index) => {
    const baseScene = sceneById.get(slide.id) ?? document.scenes[index];
    if (!baseScene) {
      return createSceneFromSlide(slide);
    }
    return mergeSlideIntoScene(slide, baseScene);
  });

  return {
    ...document,
    id: slideshow.id,
    version: slideshow.version,
    meta: slideshow.meta,
    scenes: mergedScenes,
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

export function toPersistedDocument(slideshow: Slideshow, sourceDocument: PresentationDocument | null): PresentationDocument {
  if (sourceDocument && isSceneDeckDocument(sourceDocument)) {
    return mergeSlideshowIntoSceneDeck(slideshow, sourceDocument);
  }
  return slideshow;
}

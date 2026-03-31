import type { SlideElement } from '../schemas/elements.js';
import type { Slideshow } from '../schemas/slideshow.js';
import type { SceneBlock, SceneDeck, TimelineStep } from '../schemas/scene.js';

function elementToBlock(element: SlideElement): SceneBlock {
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
        params: element.params,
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
      const exhaustiveCheck: never = element;
      throw new Error(`Unsupported legacy element: ${JSON.stringify(exhaustiveCheck)}`);
    }
  }
}

function stepToTimelineStep(step: number): TimelineStep {
  return {
    id: `step-${step}`,
    label: `Step ${step}`,
    actions: [],
  };
}

export function legacySlideshowToSceneDeck(slideshow: Slideshow): SceneDeck {
  return {
    id: slideshow.id,
    meta: slideshow.meta,
    version: slideshow.version,
    scenes: slideshow.slides.map((slide) => ({
      id: slide.id,
      kind: 'legacy-slide',
      layout: slide.layout,
      blocks: slide.elements.map(elementToBlock),
      timeline: slide.steps.map(stepToTimelineStep),
      interactions: [],
      notes: slide.speakerNotes ? [{ id: `${slide.id}-note`, content: slide.speakerNotes }] : undefined,
      transition: slide.transition,
    })),
  };
}

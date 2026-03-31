import { describe, expect, it } from 'vitest';
import { SlideshowSchema } from '../schemas/slideshow';
import {
  PresentationDocumentSchema,
  isLegacySlideshowDocument,
  isSceneDeckDocument,
} from '../schemas/presentation-document';
import { legacySlideshowToSceneDeck } from '../adapters/legacy-slideshow';

describe('PresentationDocumentSchema', () => {
  it('accepts a legacy slideshow document', () => {
    const slideshow = SlideshowSchema.parse({
      id: 'show-1',
      version: 1,
      meta: {
        title: '牛顿第二定律',
        subject: 'physics',
        grade: 'senior_1',
        theme: 'default',
        createdAt: '2026-03-31T00:00:00Z',
        updatedAt: '2026-03-31T00:00:00Z',
      },
      slides: [
        {
          id: 'slide-1',
          layout: 'full',
          transition: 'fade',
          steps: [0, 1],
          speakerNotes: '先解释概念，再展示图示。',
          elements: [
            { id: 'heading-1', type: 'heading', content: '牛顿第二定律', style: {} },
            { id: 'text-1', type: 'text', content: 'F = ma', style: {} },
          ],
        },
      ],
    });

    const result = PresentationDocumentSchema.parse(slideshow);
    expect(isLegacySlideshowDocument(result)).toBe(true);
    expect(isSceneDeckDocument(result)).toBe(false);
  });

  it('accepts a scene deck document', () => {
    const deck = {
      id: 'deck-1',
      version: 1,
      meta: {
        title: '交互式示例',
        subject: 'physics',
        grade: 'senior_1',
        theme: 'runtime-blue',
        createdAt: '2026-03-31T00:00:00Z',
        updatedAt: '2026-03-31T00:00:00Z',
      },
      scenes: [
        {
          id: 'scene-1',
          kind: 'concept',
          layout: 'full',
          blocks: [{ id: 'title-1', type: 'title', content: '交互式示例', style: {} }],
          timeline: [],
          interactions: [],
        },
      ],
    };

    const result = PresentationDocumentSchema.parse(deck);
    expect(isSceneDeckDocument(result)).toBe(true);
    expect(isLegacySlideshowDocument(result)).toBe(false);
  });
});

describe('legacySlideshowToSceneDeck', () => {
  it('converts legacy slides into scenes with preserved metadata and block ordering', () => {
    const slideshow = SlideshowSchema.parse({
      id: 'show-2',
      version: 1,
      meta: {
        title: '函数图像',
        subject: 'math',
        grade: 'junior_3',
        theme: 'graph-paper',
        createdAt: '2026-03-31T00:00:00Z',
        updatedAt: '2026-03-31T00:00:00Z',
      },
      slides: [
        {
          id: 'slide-1',
          layout: 'split-left',
          transition: 'slide-left',
          steps: [0, 1, 2],
          speakerNotes: '观察函数图像整体走势。',
          elements: [
            { id: 'heading-1', type: 'heading', content: '函数图像', style: {} },
            { id: 'text-1', type: 'text', content: '先看增减，再看最值。', style: {} },
            {
              id: 'image-1',
              type: 'image',
              src: '/graphs/parabola.png',
              alt: '抛物线',
              style: {},
            },
          ],
        },
      ],
    });

    const deck = legacySlideshowToSceneDeck(slideshow);

    expect(deck.meta).toEqual(slideshow.meta);
    expect(deck.scenes).toHaveLength(1);
    expect(deck.scenes[0].id).toBe('slide-1');
    expect(deck.scenes[0].blocks.map((block) => block.id)).toEqual([
      'heading-1',
      'text-1',
      'image-1',
    ]);
    expect(deck.scenes[0].timeline).toHaveLength(3);
    expect(deck.scenes[0].notes?.[0]?.content).toBe('观察函数图像整体走势。');
  });
});

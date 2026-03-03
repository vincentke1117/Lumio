import { describe, it, expect } from 'vitest';
import { SlideSchema, SlideshowSchema } from '../schemas/slideshow';

describe('SlideSchema', () => {
  it('validates a minimal slide', () => {
    const slide = {
      id: 'page_1',
      layout: 'full',
      elements: [{ id: 'h1', type: 'heading', content: 'Title', style: {} }],
      steps: [0],
      transition: 'fade',
    };
    expect(SlideSchema.parse(slide)).toBeDefined();
  });

  it('validates slide with speakerNotes', () => {
    const slide = {
      id: 'page_1',
      layout: 'split-left',
      elements: [],
      steps: [],
      transition: 'none',
      speakerNotes: 'Remember to explain this slowly.',
    };
    const result = SlideSchema.parse(slide);
    expect(result.speakerNotes).toBe('Remember to explain this slowly.');
  });

  it('rejects slide with invalid layout', () => {
    expect(() =>
      SlideSchema.parse({
        id: 'p1',
        layout: 'invalid',
        elements: [],
        steps: [],
        transition: 'fade',
      }),
    ).toThrow();
  });
});

describe('SlideshowSchema', () => {
  it('validates a complete slideshow', () => {
    const slideshow = {
      id: 'show_1',
      meta: {
        title: '牛顿第二定律',
        subject: 'physics',
        grade: 'senior_2',
        theme: 'science_dark',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
      slides: [
        {
          id: 'page_1',
          layout: 'full',
          elements: [
            { id: 'h1', type: 'heading', content: 'F = ma', style: {} },
            {
              id: 'a1',
              type: 'animation',
              component: 'ForceVector',
              renderer: 'r3f',
              params: { mass: 2, force: 10 },
              interactive: true,
            },
          ],
          steps: [0, 1],
          transition: 'slide-left',
        },
      ],
      version: 1,
    };
    const result = SlideshowSchema.parse(slideshow);
    expect(result.meta.title).toBe('牛顿第二定律');
    expect(result.slides).toHaveLength(1);
    expect(result.slides[0].elements).toHaveLength(2);
  });

  it('rejects slideshow without slides', () => {
    expect(() =>
      SlideshowSchema.parse({
        id: 'show_1',
        meta: {
          title: 'Test',
          subject: 'physics',
          grade: 'senior_1',
          theme: 'default',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        version: 1,
      }),
    ).toThrow();
  });
});

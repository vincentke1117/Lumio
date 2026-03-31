// apps/web/src/lib/__tests__/reveal-converter.test.ts
import { describe, it, expect } from 'vitest';
import { convertToRevealMarkup } from '../reveal-converter';
import type { Slideshow, SlideElement } from '@lumio/shared';

describe('convertToRevealMarkup', () => {
  const mockSlideshow: Slideshow = {
    id: 'test-id',
    version: 1,
    meta: {
      title: 'Test Slideshow',
      subject: 'physics',
      grade: 'senior_1',
      theme: 'dark',
      createdAt: '2026-03-03T00:00:00Z',
      updatedAt: '2026-03-03T00:00:00Z',
    },
    slides: [
      {
        id: 'slide-1',
        layout: 'full',
        elements: [
          { id: 'el-1', type: 'heading', content: 'Hello World', style: {} },
          { id: 'el-2', type: 'text', content: 'This is a test slide.', style: {} },
        ],
        steps: [],
        transition: 'fade',
      },
      {
        id: 'slide-2',
        layout: 'full',
        elements: [
          {
            id: 'el-3',
            type: 'animation',
            component: 'ForceVector',
            renderer: 'r3f',
            params: { force: 100, angle: 45 },
            interactive: false,
          },
        ],
        steps: [],
        transition: 'slide-left',
        speakerNotes: 'Explain force vectors',
      },
    ],
  };

  it('should convert slideshow to reveal.js markup', () => {
    const html = convertToRevealMarkup(mockSlideshow);

    expect(html).toContain('<section');
    expect(html).toContain('<h1>Hello World</h1>');
    expect(html).toContain('<p>This is a test slide.</p>');
  });

  it('should include transition attribute', () => {
    const html = convertToRevealMarkup(mockSlideshow);

    expect(html).toContain('data-transition="fade"');
    expect(html).toContain('data-transition="slide"'); // slide-left mapped to slide
  });

  it('should create animation placeholder with data attributes', () => {
    const html = convertToRevealMarkup(mockSlideshow);

    expect(html).toContain('data-animation-id="el-3"');
    expect(html).toContain('data-component="ForceVector"');
    expect(html).toContain('data-params=');
  });

  it('should include speaker notes', () => {
    const html = convertToRevealMarkup(mockSlideshow);

    expect(html).toContain('<aside class="notes">Explain force vectors</aside>');
  });
});

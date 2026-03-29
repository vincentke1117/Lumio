import { describe, it, expect } from 'vitest';
import { generateOfflineHtml } from '../services/export.js';
import type { Slideshow } from '@lumio/shared';

const mockSlideshow: Slideshow = {
  id: 'export-1',
  meta: { title: '牛顿定律', subject: 'physics', grade: 'senior_1', theme: 'default', createdAt: '', updatedAt: '' },
  slides: [
    {
      id: 'slide-1',
      layout: 'full',
      elements: [
        { id: 'h1', type: 'heading', content: '牛顿第一定律', style: {} },
        { id: 't1', type: 'text', content: '惯性定律：物体保持静止或匀速直线运动', style: {} },
        { id: 'a1', type: 'animation', component: 'ForceVector', renderer: 'svg', params: {}, interactive: false },
      ],
      steps: [0],
      transition: 'fade',
    },
  ],
  version: 1,
};

describe('generateOfflineHtml', () => {
  it('returns valid HTML string', () => {
    const html = generateOfflineHtml(mockSlideshow);
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('<html');
    expect(html).toContain('</html>');
  });

  it('includes slideshow title', () => {
    const html = generateOfflineHtml(mockSlideshow);
    expect(html).toContain('牛顿定律');
  });

  it('embeds slideshow JSON', () => {
    const html = generateOfflineHtml(mockSlideshow);
    expect(html).toContain('"export-1"');
    expect(html).toContain('牛顿第一定律');
  });

  it('includes Lumio watermark', () => {
    const html = generateOfflineHtml(mockSlideshow);
    expect(html).toContain('Lumio');
  });

  it('includes keyboard navigation script', () => {
    const html = generateOfflineHtml(mockSlideshow);
    expect(html).toContain('ArrowRight');
    expect(html).toContain('navigate');
  });
});

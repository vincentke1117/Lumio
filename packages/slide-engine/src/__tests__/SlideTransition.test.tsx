import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SlideEngine } from '../SlideEngine';
import type { Slideshow } from '@lumio/shared';

const twoSlides: Slideshow = {
  id: 'test',
  meta: {
    title: 'T',
    subject: 'physics',
    grade: 'senior_1',
    theme: 'default',
    createdAt: '',
    updatedAt: '',
  },
  slides: [
    {
      id: 'p1',
      layout: 'full',
      elements: [{ id: 'h1', type: 'heading', content: 'Slide 1', style: {} }],
      steps: [0],
      transition: 'fade',
    },
    {
      id: 'p2',
      layout: 'full',
      elements: [{ id: 'h2', type: 'heading', content: 'Slide 2', style: {} }],
      steps: [0],
      transition: 'slide-left',
    },
  ],
  version: 1,
};

describe('Page transitions', () => {
  it('wraps slides in a motion div with data-slide-id', () => {
    const { container } = render(<SlideEngine slideshow={twoSlides} />);
    expect(container.querySelector('[data-slide-id="p1"]')).not.toBeNull();
  });

  it('transitions between slides on navigation — slide 2 becomes visible', () => {
    render(<SlideEngine slideshow={twoSlides} />);
    expect(screen.getByText('Slide 1')).toBeDefined();
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByText('Slide 2')).toBeDefined();
  });

  it('slide 1 content is gone after navigating to slide 2', () => {
    render(<SlideEngine slideshow={twoSlides} />);
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    // With AnimatePresence mode="wait", old slide unmounts
    expect(screen.queryByText('Slide 1')).toBeNull();
  });
});

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SlideRenderer } from '../SlideRenderer';
import type { Slide } from '@lumio/shared';

describe('SlideRenderer', () => {
  const slide: Slide = {
    id: 'p1',
    layout: 'full',
    elements: [
      { id: 'h1', type: 'heading', content: 'Title Heading', style: {} },
      { id: 't1', type: 'text', content: 'Body text content', style: {} },
    ],
    steps: [0, 1],
    transition: 'fade',
  };

  it('renders all elements in the slide', () => {
    render(<SlideRenderer slide={slide} currentStep={1} />);
    expect(screen.getByText('Title Heading')).toBeDefined();
    expect(screen.getByText('Body text content')).toBeDefined();
  });

  it('hides elements beyond current step via opacity', () => {
    const { container } = render(<SlideRenderer slide={slide} currentStep={0} />);
    // Second element (step index 1) should be opacity 0 at step 0
    const wrappers = container.querySelectorAll('[data-step]');
    expect(wrappers[0].getAttribute('data-step')).toBe('0');
    expect((wrappers[1] as HTMLElement).style.opacity).toBe('0');
  });

  it('shows elements up to and including current step', () => {
    const { container } = render(<SlideRenderer slide={slide} currentStep={1} />);
    const wrappers = container.querySelectorAll('[data-step]');
    expect((wrappers[0] as HTMLElement).style.opacity).toBe('1');
    expect((wrappers[1] as HTMLElement).style.opacity).toBe('1');
  });

  it('applies correct data-layout attribute', () => {
    const splitSlide: Slide = { ...slide, layout: 'split-left' };
    const { container } = render(<SlideRenderer slide={splitSlide} currentStep={1} />);
    const layoutEl = container.firstChild as HTMLElement;
    expect(layoutEl.dataset.layout).toBe('split-left');
  });
});

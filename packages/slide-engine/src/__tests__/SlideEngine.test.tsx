import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SlideEngine } from '../SlideEngine';
import type { Slideshow } from '@lumio/shared';

const mockSlideshow: Slideshow = {
  id: 'test',
  meta: {
    title: 'Test Slideshow',
    subject: 'physics',
    grade: 'senior_1',
    theme: 'default',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  slides: [
    {
      id: 'p1',
      layout: 'full',
      elements: [{ id: 'h1', type: 'heading', content: 'Page 1 Title', style: {} }],
      steps: [0],
      transition: 'fade',
    },
    {
      id: 'p2',
      layout: 'full',
      elements: [{ id: 'h2', type: 'heading', content: 'Page 2 Title', style: {} }],
      steps: [0],
      transition: 'fade',
    },
  ],
  version: 1,
};

describe('SlideEngine', () => {
  it('renders the first slide by default', () => {
    render(<SlideEngine slideshow={mockSlideshow} />);
    expect(screen.getByText('Page 1 Title')).toBeDefined();
  });

  it('navigates to next slide on ArrowRight key', () => {
    render(<SlideEngine slideshow={mockSlideshow} />);
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByText('Page 2 Title')).toBeDefined();
  });

  it('navigates to previous slide on ArrowLeft key', () => {
    render(<SlideEngine slideshow={mockSlideshow} />);
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    expect(screen.getByText('Page 1 Title')).toBeDefined();
  });

  it('shows slide counter', () => {
    render(<SlideEngine slideshow={mockSlideshow} />);
    expect(screen.getByText('1 / 2')).toBeDefined();
  });

  it('updates counter after navigation', () => {
    render(<SlideEngine slideshow={mockSlideshow} />);
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByText('2 / 2')).toBeDefined();
  });
});

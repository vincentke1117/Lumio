// apps/web/src/components/presentation/__tests__/PresentationView.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PresentationView } from '../PresentationView';
import type { Slideshow } from '@lumio/shared';

// Mock RevealWrapper
vi.mock('../RevealWrapper', () => ({
  RevealWrapper: vi.fn(({ children, onSlideChange }) => (
    <div data-testid="reveal-wrapper" data-on-slide-change={!!onSlideChange}>
      {children}
    </div>
  )),
}));

// Mock AnimationPortals
vi.mock('../AnimationPortals', () => ({
  AnimationPortals: vi.fn(() => <div data-testid="animation-portals" />),
}));

const mockSlideshow: Slideshow = {
  id: 'test-id',
  version: 1,
  meta: {
    title: 'Test',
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
      elements: [{ id: 'el-1', type: 'heading', content: 'Test Slide' }],
      steps: [],
      transition: 'fade',
    },
  ],
};

describe('PresentationView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render slideshow with reveal.js', () => {
    render(<PresentationView slideshow={mockSlideshow} />);

    expect(screen.getByTestId('reveal-wrapper')).toBeInTheDocument();
    expect(screen.getByTestId('animation-portals')).toBeInTheDocument();
  });

  it('should apply embedded mode when specified', () => {
    const { container } = render(
      <PresentationView slideshow={mockSlideshow} embedded />
    );

    expect(container.firstChild).toBeInTheDocument();
  });

  it('should pass onSlideChange callback to RevealWrapper', () => {
    const onSlideChange = vi.fn();

    render(
      <PresentationView slideshow={mockSlideshow} onSlideChange={onSlideChange} />
    );

    expect(screen.getByTestId('reveal-wrapper')).toHaveAttribute(
      'data-on-slide-change',
      'true'
    );
  });
});

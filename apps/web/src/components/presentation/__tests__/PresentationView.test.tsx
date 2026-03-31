import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { SceneDeck, Slideshow } from '@lumio/shared';
import { PresentationView } from '../PresentationView';

vi.mock('../RevealWrapper', () => ({
  RevealWrapper: vi.fn(({ children, onSlideChange }) => (
    <div data-testid="reveal-wrapper" data-on-slide-change={Boolean(onSlideChange)}>
      {children}
    </div>
  )),
}));

vi.mock('../AnimationPortals', () => ({
  AnimationPortals: vi.fn(() => <div data-testid="animation-portals" />),
}));

vi.mock('../runtime', () => ({
  SceneDeckView: vi.fn(() => <div data-testid="scene-deck-view" />),
}));

const mockSlideshow: Slideshow = {
  id: 'legacy-id',
  version: 1,
  meta: {
    title: 'Legacy Deck',
    subject: 'physics',
    grade: 'senior_1',
    theme: 'default',
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-03-01T00:00:00Z',
  },
  slides: [
    {
      id: 'slide-1',
      layout: 'full',
      elements: [{ id: 'h1', type: 'heading', content: 'Legacy Slide', style: {} }],
      steps: [0],
      transition: 'fade',
    },
  ],
};

const mockSceneDeck: SceneDeck = {
  id: 'scene-id',
  version: 1,
  meta: {
    title: 'Scene Deck',
    subject: 'math',
    grade: 'senior_1',
    theme: 'runtime-blue',
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-03-01T00:00:00Z',
  },
  scenes: [
    {
      id: 'scene-1',
      kind: 'concept',
      layout: 'full',
      blocks: [{ id: 'title-1', type: 'title', content: 'Scene Title', style: {} }],
      timeline: [],
      interactions: [],
    },
  ],
};

describe('PresentationView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders legacy slideshow with reveal wrapper and animation portals', () => {
    render(<PresentationView slideshow={mockSlideshow} />);

    expect(screen.getByTestId('reveal-wrapper')).toBeInTheDocument();
    expect(screen.getByTestId('animation-portals')).toBeInTheDocument();
    expect(screen.queryByTestId('scene-deck-view')).not.toBeInTheDocument();
  });

  it('renders scene deck via runtime view', () => {
    render(<PresentationView document={mockSceneDeck} />);

    expect(screen.getByTestId('scene-deck-view')).toBeInTheDocument();
    expect(screen.queryByTestId('animation-portals')).not.toBeInTheDocument();
  });

  it('passes onSlideChange callback to legacy reveal wrapper', () => {
    render(<PresentationView slideshow={mockSlideshow} onSlideChange={vi.fn()} />);

    expect(screen.getByTestId('reveal-wrapper')).toHaveAttribute('data-on-slide-change', 'true');
  });
});


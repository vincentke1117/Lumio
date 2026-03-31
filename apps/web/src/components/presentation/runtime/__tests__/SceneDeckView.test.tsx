import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { SceneDeck } from '@lumio/shared';
import { SceneDeckView } from '../SceneDeckView';

vi.mock('../../RevealWrapper', () => ({
  RevealWrapper: vi.fn(({ children }) => <div data-testid="reveal-wrapper">{children}</div>),
}));

vi.mock('../SceneInteractions', () => ({
  SceneInteractions: vi.fn(({ scene, active }) => (
    <div data-testid="scene-interactions" data-scene-id={scene.id} data-active={active ? 'true' : 'false'} />
  )),
}));

const sceneDeck: SceneDeck = {
  id: 'scene-deck-test',
  version: 1,
  meta: {
    title: 'Scene Deck Test',
    subject: 'physics',
    grade: 'senior_1',
    theme: 'runtime',
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-03-01T00:00:00Z',
  },
  scenes: [
    {
      id: 'scene-1',
      kind: 'concept',
      layout: 'full',
      blocks: [{ id: 'title-1', type: 'title', content: '第一页', style: {} }],
      timeline: [],
      interactions: [],
    },
    {
      id: 'scene-2',
      kind: 'summary',
      layout: 'full',
      blocks: [{ id: 'title-2', type: 'title', content: '第二页', style: {} }],
      timeline: [],
      interactions: [],
    },
  ],
};

describe('SceneDeckView', () => {
  it('renders scene sections with runtime interaction containers', () => {
    render(<SceneDeckView document={sceneDeck} />);

    expect(screen.getByTestId('reveal-wrapper')).toBeInTheDocument();
    const interactionNodes = screen.getAllByTestId('scene-interactions');
    expect(interactionNodes).toHaveLength(2);
    expect(interactionNodes[0]).toHaveAttribute('data-active', 'true');
    expect(interactionNodes[1]).toHaveAttribute('data-active', 'false');
  });
});


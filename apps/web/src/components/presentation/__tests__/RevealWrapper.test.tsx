// apps/web/src/components/presentation/__tests__/RevealWrapper.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { RevealWrapper } from '../RevealWrapper';

// Mock reveal.js
const mockDeck = {
  initialize: vi.fn().mockResolvedValue(undefined),
  destroy: vi.fn(),
  layout: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
};

vi.mock('reveal.js', () => ({
  default: vi.fn(() => mockDeck),
}));

describe('RevealWrapper', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render children inside reveal.js structure', () => {
    render(
      <RevealWrapper>
        <section>Slide 1</section>
        <section>Slide 2</section>
      </RevealWrapper>
    );

    const revealContainer = document.querySelector('.reveal');
    expect(revealContainer).toBeInTheDocument();
    expect(revealContainer?.querySelector('.slides')).toBeInTheDocument();
  });

  it('should call onReady when reveal.js is initialized', async () => {
    const onReady = vi.fn();

    render(
      <RevealWrapper onReady={onReady}>
        <section>Test</section>
      </RevealWrapper>
    );

    await waitFor(() => {
      expect(onReady).toHaveBeenCalled();
    });
  });

  it('should apply custom config', () => {
    const config = { embedded: true, controls: false };

    render(
      <RevealWrapper config={config}>
        <section>Test</section>
      </RevealWrapper>
    );

    // Component should render without errors
    expect(document.querySelector('.reveal')).toBeInTheDocument();
  });
});

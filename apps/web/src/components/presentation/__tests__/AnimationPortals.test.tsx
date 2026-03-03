// apps/web/src/components/presentation/__tests__/AnimationPortals.test.tsx
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { AnimationPortals } from '../AnimationPortals';

// Mock the animations registry
vi.mock('@lumio/animations', () => ({
  defaultRegistry: {
    resolve: vi.fn((name: string) => {
      // Return a mock component for known names
      if (name === 'ForceVector' || name === 'Molecule3D') {
        return () => <div data-testid={`mock-${name}`}>{name} Component</div>;
      }
      return null;
    }),
  },
}));

describe('AnimationPortals', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    // Clean up any DOM elements we created
    document.querySelectorAll('[data-animation-id]').forEach((el) => el.remove());
  });

  it('should render nothing when no animation placeholders exist', () => {
    const { container } = render(<AnimationPortals />);
    expect(container.innerHTML).toBe('');
  });

  it('should render animation components into placeholders', async () => {
    // Create a mock placeholder in the DOM
    const placeholder = document.createElement('div');
    placeholder.setAttribute('data-animation-id', 'test-1');
    placeholder.setAttribute('data-component', 'ForceVector');
    placeholder.setAttribute('data-params', '{"force":100}');
    document.body.appendChild(placeholder);

    render(<AnimationPortals />);

    // Portal should render the component into the placeholder
    expect(placeholder.innerHTML).not.toBe('');
    expect(placeholder.querySelector('[data-testid="mock-ForceVector"]')).toBeInTheDocument();
  });

  it('should handle missing components gracefully', () => {
    const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    // Create a placeholder with unknown component
    const placeholder = document.createElement('div');
    placeholder.setAttribute('data-animation-id', 'test-2');
    placeholder.setAttribute('data-component', 'UnknownComponent');
    placeholder.setAttribute('data-params', '{}');
    document.body.appendChild(placeholder);

    render(<AnimationPortals />);

    expect(consoleWarnSpy).toHaveBeenCalledWith(
      expect.stringContaining('UnknownComponent')
    );

    consoleWarnSpy.mockRestore();
  });
});

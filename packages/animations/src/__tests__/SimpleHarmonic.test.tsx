import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SimpleHarmonicParamsSchema } from '../physics/SimpleHarmonic/params';
import { SimpleHarmonic } from '../physics/SimpleHarmonic/SimpleHarmonic';

describe('SimpleHarmonicParamsSchema', () => {
  it('validates valid params', () => {
    const params = { amplitude: 50, frequency: 1, damping: 0 };
    expect(SimpleHarmonicParamsSchema.parse(params)).toEqual(expect.objectContaining(params));
  });

  it('applies defaults for missing optional params', () => {
    const result = SimpleHarmonicParamsSchema.parse({});
    expect(result.amplitude).toBe(40);
    expect(result.frequency).toBe(1);
    expect(result.damping).toBe(0);
  });
});

describe('SimpleHarmonic component', () => {
  it('renders an SVG element', () => {
    const { container } = render(<SimpleHarmonic params={{ amplitude: 40, frequency: 1 }} />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
  });

  it('renders with the animation label', () => {
    render(<SimpleHarmonic params={{}} />);
    expect(screen.getByText(/简谐运动/)).toBeDefined();
  });
});

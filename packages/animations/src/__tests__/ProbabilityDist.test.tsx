import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ProbabilityDistParamsSchema } from '../math/ProbabilityDist/params';
import { ProbabilityDist } from '../math/ProbabilityDist/ProbabilityDist';

describe('ProbabilityDistParamsSchema', () => {
  it('validates valid params', () => {
    expect(ProbabilityDistParamsSchema.parse({ type: 'uniform', mean: 5, stdDev: 2 })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = ProbabilityDistParamsSchema.parse({});
    expect(r.type).toBe('normal');
    expect(r.mean).toBe(0);
    expect(r.stdDev).toBe(1);
  });
});

describe('ProbabilityDist component', () => {
  it('renders an SVG element', () => {
    const { container } = render(<ProbabilityDist params={{}} />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
  it('renders the label', () => {
    const { getByText } = render(<ProbabilityDist params={{}} />);
    expect(getByText(/正态分布/)).toBeDefined();
  });
});

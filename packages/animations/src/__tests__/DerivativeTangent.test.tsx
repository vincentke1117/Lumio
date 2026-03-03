import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { DerivativeTangentParamsSchema } from '../math/DerivativeTangent/params';
import { DerivativeTangent } from '../math/DerivativeTangent/DerivativeTangent';

describe('DerivativeTangentParamsSchema', () => {
  it('validates valid params', () => {
    expect(DerivativeTangentParamsSchema.parse({ expression: 'x * x * x', x0: 2 })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = DerivativeTangentParamsSchema.parse({});
    expect(r.expression).toBe('x * x');
    expect(r.x0).toBe(1);
  });
});

describe('DerivativeTangent component', () => {
  it('renders an SVG element', () => {
    const { container } = render(<DerivativeTangent params={{}} />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
  it('renders the label', () => {
    const { getByText } = render(<DerivativeTangent params={{}} />);
    expect(getByText(/导数与切线/)).toBeDefined();
  });
});

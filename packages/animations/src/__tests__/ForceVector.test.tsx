import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ForceVectorParamsSchema } from '../physics/ForceVector/params';
import { ForceVector } from '../physics/ForceVector/ForceVector';

describe('ForceVectorParamsSchema', () => {
  it('validates valid params', () => {
    expect(ForceVectorParamsSchema.parse({ f1x: 3, f1y: 4 })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = ForceVectorParamsSchema.parse({});
    expect(r.f1x).toBe(3);
    expect(r.f1y).toBe(4);
  });
});

describe('ForceVector component', () => {
  it('renders the R3F canvas container', () => {
    const { getByTestId } = render(<ForceVector params={{}} />);
    expect(getByTestId('r3f-canvas')).toBeDefined();
  });
  it('renders the label', () => {
    const { getByText } = render(<ForceVector params={{}} />);
    expect(getByText(/力的合成与分解/)).toBeDefined();
  });
});

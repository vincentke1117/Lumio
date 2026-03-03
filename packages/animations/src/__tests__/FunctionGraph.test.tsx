import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { FunctionGraphParamsSchema } from '../math/FunctionGraph/params';
import { FunctionGraph } from '../math/FunctionGraph/FunctionGraph';

describe('FunctionGraphParamsSchema', () => {
  it('validates valid params', () => {
    expect(FunctionGraphParamsSchema.parse({ expression: 'Math.cos(x)' })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = FunctionGraphParamsSchema.parse({});
    expect(r.expression).toBe('Math.sin(x)');
  });
});

describe('FunctionGraph component', () => {
  it('renders an SVG element', () => {
    const { container } = render(<FunctionGraph params={{}} />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
  it('renders the label', () => {
    const { getByText } = render(<FunctionGraph params={{}} />);
    expect(getByText(/函数图像/)).toBeDefined();
  });
});

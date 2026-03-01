import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { VectorOperationParamsSchema } from '../math/VectorOperation/params';
import { VectorOperation } from '../math/VectorOperation/VectorOperation';

describe('VectorOperationParamsSchema', () => {
  it('validates valid params', () => {
    expect(VectorOperationParamsSchema.parse({ v1x: 2, v1y: 3, operation: 'subtract' })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = VectorOperationParamsSchema.parse({});
    expect(r.operation).toBe('add');
    expect(r.v1x).toBe(3);
  });
});

describe('VectorOperation component', () => {
  it('renders an SVG element', () => {
    const { container } = render(<VectorOperation params={{}} />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
  it('renders the label', () => {
    const { getByText } = render(<VectorOperation params={{}} />);
    expect(getByText(/向量/)).toBeDefined();
  });
});

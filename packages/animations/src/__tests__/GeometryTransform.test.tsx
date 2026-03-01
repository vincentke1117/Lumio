import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { GeometryTransformParamsSchema } from '../math/GeometryTransform/params';
import { GeometryTransform } from '../math/GeometryTransform/GeometryTransform';

describe('GeometryTransformParamsSchema', () => {
  it('validates valid params', () => {
    expect(GeometryTransformParamsSchema.parse({ type: 'scale', value: 2 })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = GeometryTransformParamsSchema.parse({});
    expect(r.type).toBe('rotate');
    expect(r.value).toBe(45);
  });
});

describe('GeometryTransform component', () => {
  it('renders an SVG element', () => {
    const { container } = render(<GeometryTransform params={{}} />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
  it('renders the label', () => {
    const { getByText } = render(<GeometryTransform params={{}} />);
    expect(getByText(/几何变换/)).toBeDefined();
  });
});

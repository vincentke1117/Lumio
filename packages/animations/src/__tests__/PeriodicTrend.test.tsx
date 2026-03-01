import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { PeriodicTrendParamsSchema } from '../chemistry/PeriodicTrend/params';
import { PeriodicTrend } from '../chemistry/PeriodicTrend/PeriodicTrend';

describe('PeriodicTrendParamsSchema', () => {
  it('validates valid params', () => {
    expect(PeriodicTrendParamsSchema.parse({ property: 'atomic_radius', period: 3 })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = PeriodicTrendParamsSchema.parse({});
    expect(r.property).toBe('electronegativity');
    expect(r.period).toBe(2);
  });
});

describe('PeriodicTrend component', () => {
  it('renders an SVG element', () => {
    const { container } = render(<PeriodicTrend params={{}} />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
  it('renders the label', () => {
    const { getByText } = render(<PeriodicTrend params={{}} />);
    expect(getByText(/元素周期律/)).toBeDefined();
  });
});

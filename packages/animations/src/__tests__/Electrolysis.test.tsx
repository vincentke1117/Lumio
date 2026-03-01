import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ElectrolysisParamsSchema } from '../chemistry/Electrolysis/params';
import { Electrolysis } from '../chemistry/Electrolysis/Electrolysis';

describe('ElectrolysisParamsSchema', () => {
  it('validates valid params', () => {
    expect(ElectrolysisParamsSchema.parse({ voltage: 6, electrolyte: 'NaCl' })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = ElectrolysisParamsSchema.parse({});
    expect(r.voltage).toBe(3);
    expect(r.electrolyte).toBe('CuSO4');
  });
});

describe('Electrolysis component', () => {
  it('renders a canvas element', () => {
    const { container } = render(<Electrolysis params={{}} />);
    expect(container.querySelector('canvas')).not.toBeNull();
  });
  it('renders the label', () => {
    const { getByText } = render(<Electrolysis params={{}} />);
    expect(getByText(/电解/)).toBeDefined();
  });
});

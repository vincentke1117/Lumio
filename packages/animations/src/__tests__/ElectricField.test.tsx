import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ElectricFieldParamsSchema } from '../physics/ElectricField/params';
import { ElectricField } from '../physics/ElectricField/ElectricField';

describe('ElectricFieldParamsSchema', () => {
  it('validates valid params', () => {
    expect(ElectricFieldParamsSchema.parse({ charge1: 2, charge2: -2 })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = ElectricFieldParamsSchema.parse({});
    expect(r.charge1).toBe(1);
    expect(r.charge2).toBe(-1);
  });
});

describe('ElectricField component', () => {
  it('renders the R3F canvas container', () => {
    const { getByTestId } = render(<ElectricField params={{}} />);
    expect(getByTestId('r3f-canvas')).toBeDefined();
  });
  it('renders the label', () => {
    const { getByText } = render(<ElectricField params={{}} />);
    expect(getByText(/电场线/)).toBeDefined();
  });
});

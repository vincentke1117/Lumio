import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Molecule3DParamsSchema } from '../chemistry/Molecule3D/params';
import { Molecule3D } from '../chemistry/Molecule3D/Molecule3D';

describe('Molecule3DParamsSchema', () => {
  it('validates valid params', () => {
    expect(Molecule3DParamsSchema.parse({ molecule: 'CH4' })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = Molecule3DParamsSchema.parse({});
    expect(r.molecule).toBe('H2O');
  });
  it('rejects invalid molecule', () => {
    expect(() => Molecule3DParamsSchema.parse({ molecule: 'XYZ' })).toThrow();
  });
});

describe('Molecule3D component', () => {
  it('renders the R3F canvas container', () => {
    const { getByTestId } = render(<Molecule3D params={{}} />);
    expect(getByTestId('r3f-canvas')).toBeDefined();
  });
  it('renders the label', () => {
    const { getByText } = render(<Molecule3D params={{}} />);
    expect(getByText(/分子3D结构/)).toBeDefined();
  });
});

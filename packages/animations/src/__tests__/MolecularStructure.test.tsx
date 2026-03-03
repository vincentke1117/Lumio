import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { MolecularStructureParamsSchema } from '../chemistry/MolecularStructure/params';
import { MolecularStructure } from '../chemistry/MolecularStructure/MolecularStructure';

describe('MolecularStructureParamsSchema', () => {
  it('validates valid params', () => {
    expect(MolecularStructureParamsSchema.parse({ formula: 'CO2' })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = MolecularStructureParamsSchema.parse({});
    expect(r.formula).toBe('H2O');
  });
  it('rejects unknown formula', () => {
    expect(() => MolecularStructureParamsSchema.parse({ formula: 'XYZ' })).toThrow();
  });
});

describe('MolecularStructure component', () => {
  it('renders an SVG element', () => {
    const { container } = render(<MolecularStructure params={{}} />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
  it('renders the label', () => {
    const { getByText } = render(<MolecularStructure params={{}} />);
    expect(getByText(/结构式/)).toBeDefined();
  });
});

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ChemReactionParamsSchema } from '../chemistry/ChemReaction/params';
import { ChemReaction } from '../chemistry/ChemReaction/ChemReaction';

describe('ChemReactionParamsSchema', () => {
  it('validates valid params', () => {
    expect(ChemReactionParamsSchema.parse({ reactants: 'A + B', products: 'C', condition: '加热' })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = ChemReactionParamsSchema.parse({});
    expect(r.condition).toBe('光照');
    expect(r.speed).toBe(1);
  });
});

describe('ChemReaction component', () => {
  it('renders the reactants text', () => {
    const { getByText } = render(<ChemReaction params={{ reactants: 'H₂ + Cl₂', products: '2HCl', condition: '光照' }} />);
    expect(getByText('H₂ + Cl₂')).toBeDefined();
  });
  it('renders the label', () => {
    const { getByText } = render(<ChemReaction params={{}} />);
    expect(getByText(/化学反应/)).toBeDefined();
  });
});

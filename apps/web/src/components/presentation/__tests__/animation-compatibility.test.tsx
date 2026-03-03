// apps/web/src/components/presentation/__tests__/animation-compatibility.test.tsx
import { describe, it, expect } from 'vitest';
import { defaultRegistry } from '@lumio/animations';

const EXPECTED_COMPONENTS = [
  // Physics
  'ForceVector',
  'Projectile',
  'SimpleHarmonic',
  'ElectricField',
  'WaveForm',
  // Math
  'FunctionGraph',
  'GeometryTransform',
  'VectorOperation',
  'DerivativeTangent',
  'ProbabilityDist',
  // Chemistry
  'Molecule3D',
  'ChemReaction',
  'PeriodicTrend',
  'Electrolysis',
  'MolecularStructure',
];

describe('Animation Components Compatibility', () => {
  it('should have all 15 expected components registered', () => {
    const registered = defaultRegistry.list();
    expect(registered.length).toBeGreaterThanOrEqual(15);
  });

  it.each(EXPECTED_COMPONENTS)('should have %s component registered', (name) => {
    const component = defaultRegistry.resolve(name);
    expect(component).toBeDefined();
    expect(typeof component).toBe('function');
  });
});

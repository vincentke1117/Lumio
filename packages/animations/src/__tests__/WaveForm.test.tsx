import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { WaveFormParamsSchema } from '../physics/WaveForm/params';
import { WaveForm } from '../physics/WaveForm/WaveForm';

describe('WaveFormParamsSchema', () => {
  it('validates valid params', () => {
    expect(WaveFormParamsSchema.parse({ amplitude: 50, wavelength: 100 })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = WaveFormParamsSchema.parse({});
    expect(r.amplitude).toBe(30);
    expect(r.wavelength).toBe(120);
  });
});

describe('WaveForm component', () => {
  it('renders a canvas element', () => {
    const { container } = render(<WaveForm params={{}} />);
    expect(container.querySelector('canvas')).not.toBeNull();
  });
  it('renders the label', () => {
    const { getByText } = render(<WaveForm params={{}} />);
    expect(getByText(/波形传播/)).toBeDefined();
  });
});

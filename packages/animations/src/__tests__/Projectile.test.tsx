import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ProjectileParamsSchema } from '../physics/Projectile/params';
import { Projectile } from '../physics/Projectile/Projectile';

describe('ProjectileParamsSchema', () => {
  it('validates valid params', () => {
    expect(ProjectileParamsSchema.parse({ velocity: 30, angle: 60 })).toBeDefined();
  });
  it('applies defaults', () => {
    const r = ProjectileParamsSchema.parse({});
    expect(r.velocity).toBe(20);
    expect(r.angle).toBe(45);
  });
});

describe('Projectile component', () => {
  it('renders a canvas element', () => {
    const { container } = render(<Projectile params={{}} />);
    expect(container.querySelector('canvas')).not.toBeNull();
  });
  it('renders the label', () => {
    const { getByText } = render(<Projectile params={{}} />);
    expect(getByText(/抛体运动/)).toBeDefined();
  });
});

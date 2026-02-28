import { describe, it, expect } from 'vitest';
import {
  HeadingElementSchema,
  AnimationElementSchema,
  SlideElementSchema,
} from '../schemas/elements';

describe('HeadingElementSchema', () => {
  it('validates a correct heading element', () => {
    const heading = {
      id: 'h1',
      type: 'heading',
      content: 'F = ma',
      style: { fontSize: 48, fontWeight: 'bold', color: '#ffffff' },
    };
    expect(HeadingElementSchema.parse(heading)).toEqual(heading);
  });

  it('rejects heading without content', () => {
    expect(() => HeadingElementSchema.parse({ id: 'h1', type: 'heading' })).toThrow();
  });
});

describe('AnimationElementSchema', () => {
  it('validates a correct animation element', () => {
    const animation = {
      id: 'anim1',
      type: 'animation',
      component: 'ForceVector',
      renderer: 'r3f',
      params: { mass: 2, force: 10, showFormula: true },
      interactive: true,
    };
    expect(AnimationElementSchema.parse(animation)).toEqual(animation);
  });

  it('rejects animation with invalid renderer', () => {
    expect(() =>
      AnimationElementSchema.parse({
        id: 'a1',
        type: 'animation',
        component: 'Test',
        renderer: 'invalid',
        params: {},
        interactive: false,
      }),
    ).toThrow();
  });
});

describe('SlideElementSchema', () => {
  it('discriminates element types correctly', () => {
    const heading = { id: 'h1', type: 'heading', content: 'Title', style: {} };
    const result = SlideElementSchema.parse(heading);
    expect(result.type).toBe('heading');
  });
});

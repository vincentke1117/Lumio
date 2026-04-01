import { describe, expect, it } from 'vitest';
import { createDefaultElement, elementLabel } from '../editor-elements';

describe('editor-elements', () => {
  it('creates default heading element', () => {
    const element = createDefaultElement('heading');
    expect(element.type).toBe('heading');
    if (element.type === 'heading') {
      expect(element.content.length).toBeGreaterThan(0);
      expect(typeof element.style.fontSize).toBe('number');
    }
  });

  it('creates default animation element', () => {
    const element = createDefaultElement('animation');
    expect(element.type).toBe('animation');
    if (element.type === 'animation') {
      expect(element.component.length).toBeGreaterThan(0);
      expect(typeof element.interactive).toBe('boolean');
    }
  });

  it('returns readable labels', () => {
    const heading = createDefaultElement('heading');
    const label = elementLabel(heading);
    expect(label.length).toBeGreaterThan(0);
  });
});


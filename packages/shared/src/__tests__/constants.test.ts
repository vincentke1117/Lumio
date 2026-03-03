import { describe, it, expect } from 'vitest';
import { SUBJECTS, GRADES, LAYOUTS, TRANSITIONS, RENDERERS } from '../constants';

describe('constants', () => {
  it('SUBJECTS contains the 6 supported subjects', () => {
    expect(SUBJECTS).toEqual(['physics', 'math', 'chemistry', 'biology', 'geography', 'history']);
  });

  it('GRADES contains all K-12 grade levels', () => {
    expect(GRADES).toContain('primary');
    expect(GRADES).toContain('senior_3');
    expect(GRADES).toHaveLength(8);
  });

  it('LAYOUTS contains the 5 layout types', () => {
    expect(LAYOUTS).toHaveLength(5);
    expect(LAYOUTS).toContain('full');
    expect(LAYOUTS).toContain('split-left');
  });

  it('TRANSITIONS contains the 5 transition types', () => {
    expect(TRANSITIONS).toHaveLength(5);
    expect(TRANSITIONS).toContain('fade');
  });

  it('RENDERERS contains the 4 renderer types', () => {
    expect(RENDERERS).toEqual(['r3f', 'canvas2d', 'gsap', 'svg']);
  });
});

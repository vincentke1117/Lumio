import { describe, it, expect } from 'vitest';
import { defaultRegistry } from '../defaultRegistry';

describe('defaultRegistry', () => {
  it('contains all 15 MVP animation components', () => {
    expect(defaultRegistry.list()).toHaveLength(15);
  });

  it('contains 5 physics components', () => {
    expect(defaultRegistry.listBySubject('physics')).toHaveLength(5);
  });

  it('contains 5 math components', () => {
    expect(defaultRegistry.listBySubject('math')).toHaveLength(5);
  });

  it('contains 5 chemistry components', () => {
    expect(defaultRegistry.listBySubject('chemistry')).toHaveLength(5);
  });

  it('getCatalog returns serializable metadata for AI prompt', () => {
    const catalog = defaultRegistry.getCatalog();
    expect(catalog.length).toBe(15);
    const json = JSON.stringify(catalog);
    expect(json).toBeDefined();
  });
});

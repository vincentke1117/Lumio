import { describe, it, expect } from 'vitest';
import { AnimationRegistry } from '../registry';

describe('AnimationRegistry', () => {
  it('registers and retrieves a component', () => {
    const registry = new AnimationRegistry();
    const DummyComponent = () => null;
    registry.register({
      name: 'TestAnim',
      subject: 'physics',
      renderer: 'svg',
      keywords: ['test'],
      description: 'A test animation',
      component: DummyComponent,
    });
    expect(registry.get('TestAnim')).toBeDefined();
    expect(registry.get('TestAnim')!.component).toBe(DummyComponent);
  });

  it('returns null for unregistered component', () => {
    const registry = new AnimationRegistry();
    expect(registry.get('NonExistent')).toBeNull();
  });

  it('lists all registered components', () => {
    const registry = new AnimationRegistry();
    const A = () => null;
    const B = () => null;
    registry.register({ name: 'A', subject: 'physics', renderer: 'r3f', keywords: [], description: '', component: A });
    registry.register({ name: 'B', subject: 'math', renderer: 'svg', keywords: [], description: '', component: B });
    expect(registry.list()).toHaveLength(2);
  });

  it('filters by subject', () => {
    const registry = new AnimationRegistry();
    const A = () => null;
    const B = () => null;
    registry.register({ name: 'A', subject: 'physics', renderer: 'r3f', keywords: [], description: '', component: A });
    registry.register({ name: 'B', subject: 'math', renderer: 'svg', keywords: [], description: '', component: B });
    expect(registry.listBySubject('physics')).toHaveLength(1);
    expect(registry.listBySubject('physics')[0].name).toBe('A');
  });

  it('getCatalog returns metadata without component references', () => {
    const registry = new AnimationRegistry();
    registry.register({ name: 'A', subject: 'physics', renderer: 'r3f', keywords: ['force'], description: 'desc', component: () => null });
    const catalog = registry.getCatalog();
    expect(catalog).toHaveLength(1);
    expect(catalog[0]).not.toHaveProperty('component');
    expect(catalog[0].name).toBe('A');
  });
});

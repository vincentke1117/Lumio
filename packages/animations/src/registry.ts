import type { Subject } from '@lumio/shared';
import type { AnimationRegistryEntry, AnimationCatalogEntry } from './types';

export class AnimationRegistry {
  private entries = new Map<string, AnimationRegistryEntry>();

  register(entry: AnimationRegistryEntry): void {
    this.entries.set(entry.name, entry);
  }

  get(name: string): AnimationRegistryEntry | null {
    return this.entries.get(name) ?? null;
  }

  list(): AnimationRegistryEntry[] {
    return Array.from(this.entries.values());
  }

  listBySubject(subject: Subject): AnimationRegistryEntry[] {
    return this.list().filter((e) => e.subject === subject);
  }

  getCatalog(): AnimationCatalogEntry[] {
    return this.list().map(({ component: _, ...meta }) => meta);
  }

  resolve(name: string): AnimationRegistryEntry['component'] | null {
    return this.get(name)?.component ?? null;
  }
}

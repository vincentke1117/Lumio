import { describe, expect, it } from 'vitest';
import { isSceneDeckDocument } from '@lumio/shared';
import { getAdminExampleDocuments } from '@/lib/admin-examples';
import { buildInitialSceneRuntime } from '../scene-runtime';

describe('runtime smoke', () => {
  it('initializes runtime state for all admin scene examples', () => {
    const examples = getAdminExampleDocuments();

    for (const example of examples) {
      expect(isSceneDeckDocument(example)).toBe(true);
      if (!isSceneDeckDocument(example)) {
        continue;
      }

      for (const scene of example.scenes) {
        const runtimeState = buildInitialSceneRuntime(scene);
        expect(runtimeState.visible.size).toBeGreaterThan(0);
        expect(runtimeState.stepIndex).toBe(0);
      }
    }
  });
});


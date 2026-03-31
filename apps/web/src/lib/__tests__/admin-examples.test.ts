import { describe, expect, it } from 'vitest';
import { PresentationDocumentSchema, isSceneDeckDocument } from '@lumio/shared';
import { ADMIN_EMAIL, getAdminExampleDocuments, isAdminUserEmail } from '../admin-examples';

describe('admin examples', () => {
  it('provides multiple seeded examples', () => {
    const examples = getAdminExampleDocuments();
    expect(examples.length).toBeGreaterThanOrEqual(3);
  });

  it('all examples satisfy presentation document schema', () => {
    const examples = getAdminExampleDocuments();
    for (const example of examples) {
      expect(() => PresentationDocumentSchema.parse(example)).not.toThrow();
    }
  });

  it('contains interactive scene decks with animation and control blocks', () => {
    const examples = getAdminExampleDocuments();
    for (const example of examples) {
      expect(isSceneDeckDocument(example)).toBe(true);
      if (!isSceneDeckDocument(example)) {
        continue;
      }

      const allBlocks = example.scenes.flatMap((scene) => scene.blocks);
      expect(allBlocks.some((block) => block.type === 'animation')).toBe(true);
      expect(allBlocks.some((block) => block.type === 'control')).toBe(true);
    }
  });

  it('matches admin email case-insensitively', () => {
    expect(isAdminUserEmail(ADMIN_EMAIL.toUpperCase())).toBe(true);
    expect(isAdminUserEmail('teacher@example.com')).toBe(false);
  });
});


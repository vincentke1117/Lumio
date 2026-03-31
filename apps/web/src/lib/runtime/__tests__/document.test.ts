import { describe, expect, it } from 'vitest';
import type { SceneDeck, Slideshow } from '@lumio/shared';
import {
  mergeSlideshowIntoSceneDeck,
  sceneDeckToLegacySlideshow,
  toEditorSlideshow,
  toPersistedDocument,
} from '../document';

function buildSceneDocument(): SceneDeck {
  return {
    id: 'scene-doc-1',
    version: 1,
    meta: {
      title: 'Scene Deck',
      subject: 'physics',
      grade: 'senior_1',
      theme: 'runtime',
      createdAt: '2026-04-01T00:00:00Z',
      updatedAt: '2026-04-01T00:00:00Z',
    },
    scenes: [
      {
        id: 'scene-1',
        kind: 'simulation',
        layout: 'full',
        blocks: [
          {
            id: 'title-1',
            type: 'title',
            content: '原始标题',
            style: {},
          },
          {
            id: 'anim-force',
            type: 'animation',
            component: 'ForceVector',
            renderer: 'r3f',
            params: { f1x: 3, f1y: 4, f2x: 2, f2y: -1 },
            interactive: true,
            style: {},
          },
          {
            id: 'ctrl-f1x',
            type: 'control',
            controlType: 'slider',
            label: 'F1X',
            valueKey: 'f1x',
            min: -10,
            max: 10,
            step: 1,
            defaultValue: 3,
            style: {},
          },
        ],
        timeline: [{ id: 'step-1', actions: [{ type: 'highlight', target: 'anim-force' }] }],
        interactions: [
          {
            id: 'rule-1',
            trigger: { type: 'control-change', source: 'ctrl-f1x', valueKey: 'f1x' },
            effects: [{ type: 'set-animation-state', target: 'anim-force', state: 'f1x', valueFrom: 'f1x' }],
          },
        ],
        stateDefaults: {
          visible: ['title-1', 'anim-force', 'ctrl-f1x'],
          highlighted: [],
          controls: { f1x: 3 },
        },
      },
    ],
  };
}

describe('document adapters', () => {
  it('converts scene deck to editor slideshow and keeps control placeholders', () => {
    const sceneDoc = buildSceneDocument();
    const slideshow = toEditorSlideshow(sceneDoc);

    expect(slideshow.slides).toHaveLength(1);
    expect(slideshow.slides[0].elements.some((el) => el.id === 'ctrl-f1x-control-note')).toBe(true);
  });

  it('merges edited slideshow back into scene deck while preserving interaction blocks', () => {
    const sceneDoc = buildSceneDocument();
    const editor = sceneDeckToLegacySlideshow(sceneDoc);

    const edited: Slideshow = {
      ...editor,
      slides: [
        {
          ...editor.slides[0],
          elements: editor.slides[0].elements.map((element) => {
            if (element.id === 'title-1' && element.type === 'heading') {
              return { ...element, content: '编辑后的标题' };
            }
            if (element.id === 'anim-force' && element.type === 'animation') {
              return { ...element, params: { ...element.params, f1x: 8 } };
            }
            return element;
          }),
        },
      ],
    };

    const merged = mergeSlideshowIntoSceneDeck(edited, sceneDoc);
    expect(merged.scenes[0].blocks.some((block) => block.type === 'control' && block.id === 'ctrl-f1x')).toBe(true);
    expect(merged.scenes[0].interactions).toHaveLength(1);

    const titleBlock = merged.scenes[0].blocks.find((block) => block.id === 'title-1');
    expect(titleBlock?.type).toBe('title');
    if (titleBlock?.type === 'title') {
      expect(titleBlock.content).toBe('编辑后的标题');
    }

    const animationBlock = merged.scenes[0].blocks.find((block) => block.id === 'anim-force');
    expect(animationBlock?.type).toBe('animation');
    if (animationBlock?.type === 'animation') {
      expect(animationBlock.params.f1x).toBe(8);
    }
  });

  it('returns legacy slideshow unchanged for legacy source', () => {
    const legacy: Slideshow = {
      id: 'legacy-doc',
      version: 1,
      meta: {
        title: 'Legacy',
        subject: 'physics',
        grade: 'senior_1',
        theme: 'default',
        createdAt: '2026-04-01T00:00:00Z',
        updatedAt: '2026-04-01T00:00:00Z',
      },
      slides: [
        {
          id: 'slide-1',
          layout: 'full',
          elements: [{ id: 'h1', type: 'heading', content: 'Hello', style: {} }],
          steps: [0],
          transition: 'fade',
        },
      ],
    };

    const persisted = toPersistedDocument(legacy, legacy);
    expect('slides' in persisted).toBe(true);
  });
});


import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { isSceneDeckDocument, type SceneDeck } from '@lumio/shared';
import { SceneRuntimePanel } from '../SceneRuntimePanel';
import { useEditorStore } from '@/stores/slideshowStore';

function buildSceneDeck(): SceneDeck {
  return {
    id: 'scene-editor-test',
    version: 1,
    meta: {
      title: 'Scene Editor Test',
      subject: 'physics',
      grade: 'senior_1',
      theme: 'test-theme',
      createdAt: '2026-04-01T00:00:00Z',
      updatedAt: '2026-04-01T00:00:00Z',
    },
    scenes: [
      {
        id: 'scene-1',
        kind: 'concept',
        layout: 'full',
        blocks: [
          {
            id: 'title-1',
            type: 'title',
            content: '测试标题',
            style: {},
          },
          {
            id: 'paragraph-1',
            type: 'paragraph',
            content: '测试内容',
            style: {},
          },
        ],
        timeline: [],
        interactions: [],
      },
    ],
  };
}

describe('SceneRuntimePanel', () => {
  beforeEach(() => {
    useEditorStore.getState().setPresentationDocument(buildSceneDeck(), 'row-scene-editor-test');
  });

  it('adds timeline steps for scene documents', () => {
    render(<SceneRuntimePanel />);

    fireEvent.click(screen.getByRole('button', { name: /添加步骤/ }));

    const sourceDocument = useEditorStore.getState().sourceDocument;
    expect(sourceDocument).not.toBeNull();
    expect(isSceneDeckDocument(sourceDocument!)).toBe(true);
    if (!sourceDocument || !isSceneDeckDocument(sourceDocument)) {
      return;
    }
    expect(sourceDocument.scenes[0].timeline).toHaveLength(1);
  });

  it('shows scene metadata for scene documents', () => {
    render(<SceneRuntimePanel />);

    expect(screen.getByText(/场景:/)).toBeInTheDocument();
    expect(screen.getByText('scene-1')).toBeInTheDocument();
  });

  it('shows fallback message for legacy slideshow documents', () => {
    useEditorStore.getState().setSlideshow({
      id: 'legacy-1',
      version: 1,
      meta: {
        title: 'Legacy',
        subject: 'physics',
        grade: 'senior_1',
        theme: 'default',
        createdAt: '2026-04-01T00:00:00Z',
        updatedAt: '2026-04-01T00:00:00Z',
      },
      slides: [],
    });

    render(<SceneRuntimePanel />);
    expect(screen.getByText(/legacy 结构/)).toBeInTheDocument();
  });
});

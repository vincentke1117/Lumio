import { describe, expect, it } from 'vitest';
import { SceneDeckSchema } from '../schemas/scene';

describe('SceneDeckSchema', () => {
  it('validates a scene deck with runtime blocks, timeline, and interactions', () => {
    const deck = {
      id: 'deck-runtime-1',
      version: 1,
      meta: {
        title: '交互式教学示例',
        subject: 'physics',
        grade: 'senior_1',
        theme: 'runtime-blue',
        createdAt: '2026-03-31T00:00:00Z',
        updatedAt: '2026-03-31T00:00:00Z',
      },
      scenes: [
        {
          id: 'scene-1',
          kind: 'concept',
          layout: 'full',
          blocks: [
            {
              id: 'block-title',
              type: 'title',
              content: '受力分析',
              style: {},
            },
            {
              id: 'block-figure',
              type: 'figure',
              content: {
                src: '/figure/free-body.png',
                alt: '受力图示意',
              },
              style: {},
            },
            {
              id: 'control-speed',
              type: 'control',
              controlType: 'slider',
              label: '速度',
              valueKey: 'speed',
              min: 0,
              max: 10,
              step: 1,
              defaultValue: 5,
              style: {},
            },
          ],
          timeline: [
            {
              id: 'step-1',
              label: '显示标题',
              actions: [{ type: 'show', target: 'block-title' }],
            },
            {
              id: 'step-2',
              label: '高亮图示',
              actions: [{ type: 'highlight', target: 'block-figure' }],
            },
          ],
          interactions: [
            {
              id: 'hover-link',
              trigger: {
                type: 'hover',
                source: 'block-title',
              },
              effects: [{ type: 'highlight', target: 'block-figure' }],
            },
            {
              id: 'control-link',
              trigger: {
                type: 'control-change',
                source: 'control-speed',
              },
              effects: [
                {
                  type: 'set-control',
                  key: 'speed',
                  valueFrom: 'trigger.value',
                },
              ],
            },
          ],
          stateDefaults: {
            visible: ['block-title'],
            controls: {
              speed: 5,
            },
          },
        },
      ],
    };

    const result = SceneDeckSchema.parse(deck);
    expect(result.scenes).toHaveLength(1);
    expect(result.scenes[0].timeline).toHaveLength(2);
    expect(result.scenes[0].interactions).toHaveLength(2);
  });

  it('rejects invalid runtime actions', () => {
    const deck = {
      id: 'deck-invalid-action',
      version: 1,
      meta: {
        title: 'Invalid',
        subject: 'physics',
        grade: 'senior_1',
        theme: 'runtime-blue',
        createdAt: '2026-03-31T00:00:00Z',
        updatedAt: '2026-03-31T00:00:00Z',
      },
      scenes: [
        {
          id: 'scene-1',
          kind: 'concept',
          layout: 'full',
          blocks: [{ id: 'block-title', type: 'title', content: 'Invalid', style: {} }],
          timeline: [
            {
              id: 'step-1',
              actions: [{ type: 'highlight' }],
            },
          ],
          interactions: [],
        },
      ],
    };

    expect(() => SceneDeckSchema.parse(deck)).toThrow(/target/i);
  });
});

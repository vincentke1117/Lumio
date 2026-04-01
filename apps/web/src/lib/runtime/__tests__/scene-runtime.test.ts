import { describe, expect, it } from 'vitest';
import type { Scene } from '@lumio/shared';
import {
  buildInitialSceneRuntime,
  runNextTimelineStep,
  runPreviousTimelineStep,
  runTimelineToStep,
} from '../scene-runtime';

const scene: Scene = {
  id: 'scene-step-control',
  kind: 'concept',
  layout: 'full',
  blocks: [
    {
      id: 'title',
      type: 'title',
      content: '步骤测试',
      style: {},
    },
    {
      id: 'tip',
      type: 'callout',
      content: '这里是步骤提示',
      style: {},
    },
  ],
  timeline: [
    {
      id: 'step-1',
      label: '显示提示',
      actions: [{ type: 'show', target: 'tip' }],
    },
    {
      id: 'step-2',
      label: '高亮提示',
      actions: [{ type: 'highlight', target: 'tip' }],
    },
    {
      id: 'step-3',
      label: '隐藏提示',
      actions: [{ type: 'hide', target: 'tip' }],
    },
  ],
  interactions: [],
  stateDefaults: {
    visible: ['title'],
    highlighted: [],
    controls: {},
  },
};

describe('scene runtime step controls', () => {
  it('jumps to target step index from initial state', () => {
    const runtime = runTimelineToStep(scene, 2);
    expect(runtime.stepIndex).toBe(2);
    expect(runtime.visible.has('tip')).toBe(true);
    expect(runtime.highlighted.has('tip')).toBe(true);
  });

  it('clamps target step index to valid range', () => {
    const runtime = runTimelineToStep(scene, 99);
    expect(runtime.stepIndex).toBe(scene.timeline.length);
    expect(runtime.visible.has('tip')).toBe(false);
  });

  it('moves back one step by replaying from start', () => {
    const afterTwo = runNextTimelineStep(scene, runNextTimelineStep(scene, buildInitialSceneRuntime(scene)));
    expect(afterTwo.stepIndex).toBe(2);
    expect(afterTwo.highlighted.has('tip')).toBe(true);

    const previous = runPreviousTimelineStep(scene, afterTwo);
    expect(previous.stepIndex).toBe(1);
    expect(previous.visible.has('tip')).toBe(true);
    expect(previous.highlighted.has('tip')).toBe(false);
  });
});

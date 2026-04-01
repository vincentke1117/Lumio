import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { Scene } from '@lumio/shared';
import { SceneInteractions } from '../SceneInteractions';

vi.mock('@lumio/animations', () => ({
  defaultRegistry: {
    resolve: vi.fn(() => (props: { params: Record<string, unknown> }) => (
      <div data-testid="mock-animation">f1x={String(props.params.f1x)}</div>
    )),
  },
}));

const scene: Scene = {
  id: 'scene-runtime-test',
  kind: 'simulation',
  layout: 'full',
  blocks: [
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
      label: 'F1 X',
      valueKey: 'f1x',
      min: -10,
      max: 10,
      step: 1,
      defaultValue: 3,
      style: {},
    },
    {
      id: 'scene-note',
      type: 'paragraph',
      content: '这是一条步骤提示',
      style: {},
    },
  ],
  timeline: [
    {
      id: 'step-1',
      actions: [{ type: 'show', target: 'scene-note' }],
    },
  ],
  interactions: [
    {
      id: 'rule-control',
      trigger: { type: 'control-change', source: 'ctrl-f1x', valueKey: 'f1x' },
      effects: [{ type: 'set-animation-state', target: 'anim-force', state: 'f1x', valueFrom: 'f1x' }],
    },
  ],
  stateDefaults: {
    visible: ['anim-force', 'ctrl-f1x'],
    highlighted: [],
    controls: {
      f1x: 3,
    },
  },
};

describe('SceneInteractions', () => {
  it('applies control-change effects to animation params', () => {
    render(<SceneInteractions scene={scene} />);

    expect(screen.getByTestId('mock-animation')).toHaveTextContent('f1x=3');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '7' } });
    expect(screen.getByTestId('mock-animation')).toHaveTextContent('f1x=7');
  });

  it('runs timeline step actions through next-step button', () => {
    render(<SceneInteractions scene={scene} />);

    expect(screen.queryByText('这是一条步骤提示')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /下一步/ }));
    expect(screen.getByText('这是一条步骤提示')).toBeInTheDocument();
  });

  it('supports previous, reset and jump controls for timeline', () => {
    render(<SceneInteractions scene={scene} />);

    const nextButton = screen.getByRole('button', { name: /下一步/ });
    const previousButton = screen.getByRole('button', { name: '上一步' });
    const resetButton = screen.getByRole('button', { name: '重置' });
    const jumpStepButton = screen.getByRole('button', { name: '1' });
    const jumpInitialButton = screen.getByRole('button', { name: '初始' });

    expect(previousButton).toBeDisabled();
    expect(resetButton).toBeDisabled();

    fireEvent.click(nextButton);
    expect(screen.getByText('这是一条步骤提示')).toBeInTheDocument();

    fireEvent.click(previousButton);
    expect(screen.queryByText('这是一条步骤提示')).not.toBeInTheDocument();

    fireEvent.click(jumpStepButton);
    expect(screen.getByText('这是一条步骤提示')).toBeInTheDocument();

    fireEvent.click(jumpInitialButton);
    expect(screen.queryByText('这是一条步骤提示')).not.toBeInTheDocument();
  });
});

import type { InteractionRule, InteractionTrigger, PrimitiveValue, RuntimeAction, Scene } from '@lumio/shared';

type RuntimeStepEnterTrigger = {
  type: 'step-enter';
  stepId: string;
  value?: PrimitiveValue;
};

type RuntimeHoverTrigger = {
  type: 'hover';
  source: string;
  value?: PrimitiveValue;
};

type RuntimeClickTrigger = {
  type: 'click';
  source: string;
  value?: PrimitiveValue;
};

type RuntimeControlChangeTrigger = {
  type: 'control-change';
  source: string;
  valueKey?: string;
  value?: PrimitiveValue;
};

export type RuntimeTriggerEvent =
  | RuntimeStepEnterTrigger
  | RuntimeHoverTrigger
  | RuntimeClickTrigger
  | RuntimeControlChangeTrigger;

export interface SceneRuntimeState {
  visible: Set<string>;
  highlighted: Set<string>;
  controls: Record<string, PrimitiveValue>;
  animationState: Record<string, Record<string, PrimitiveValue>>;
  stepIndex: number;
}

function cloneState(state: SceneRuntimeState): SceneRuntimeState {
  return {
    visible: new Set(state.visible),
    highlighted: new Set(state.highlighted),
    controls: { ...state.controls },
    animationState: Object.fromEntries(
      Object.entries(state.animationState).map(([key, value]) => [key, { ...value }]),
    ),
    stepIndex: state.stepIndex,
  };
}

function matchesTrigger(expected: InteractionTrigger, actual: RuntimeTriggerEvent): boolean {
  if (expected.type !== actual.type) {
    return false;
  }

  switch (actual.type) {
    case 'step-enter':
      return expected.type === 'step-enter' && expected.stepId === actual.stepId;
    case 'hover':
    case 'click':
      return (expected.type === 'hover' || expected.type === 'click') && expected.source === actual.source;
    case 'control-change':
      return (
        expected.type === 'control-change' &&
        expected.source === actual.source &&
        (expected.valueKey === undefined || expected.valueKey === actual.valueKey)
      );
    default: {
      const exhaustive: never = actual;
      return exhaustive;
    }
  }
}

function resolveActionValue(
  action: Extract<RuntimeAction, { type: 'set-control' | 'set-animation-state' }>,
  state: SceneRuntimeState,
  trigger: RuntimeTriggerEvent,
): PrimitiveValue | undefined {
  if (action.valueFrom) {
    if (action.valueFrom === '$trigger') {
      return trigger.value;
    }
    return state.controls[action.valueFrom];
  }
  return action.value;
}

export function buildInitialSceneRuntime(scene: Scene): SceneRuntimeState {
  const fallbackVisible = scene.blocks.map((block) => block.id);
  const defaultsVisible = scene.stateDefaults?.visible;
  const initialVisible = defaultsVisible && defaultsVisible.length > 0 ? defaultsVisible : fallbackVisible;

  const initialControls = { ...(scene.stateDefaults?.controls ?? {}) };
  for (const block of scene.blocks) {
    if (block.type === 'control' && block.defaultValue !== undefined && initialControls[block.valueKey] === undefined) {
      initialControls[block.valueKey] = block.defaultValue;
    }
  }

  return {
    visible: new Set(initialVisible),
    highlighted: new Set(scene.stateDefaults?.highlighted ?? []),
    controls: initialControls,
    animationState: {},
    stepIndex: 0,
  };
}

export function updateControlValue(state: SceneRuntimeState, valueKey: string, value: PrimitiveValue): SceneRuntimeState {
  const next = cloneState(state);
  next.controls[valueKey] = value;
  return next;
}

export function applyRuntimeActions(
  state: SceneRuntimeState,
  actions: RuntimeAction[],
  trigger: RuntimeTriggerEvent,
): SceneRuntimeState {
  const next = cloneState(state);

  for (const action of actions) {
    switch (action.type) {
      case 'show':
        next.visible.add(action.target);
        break;
      case 'hide':
        next.visible.delete(action.target);
        break;
      case 'highlight':
        next.highlighted.add(action.target);
        break;
      case 'set-control': {
        const value = resolveActionValue(action, next, trigger);
        if (value !== undefined) {
          next.controls[action.key] = value;
        }
        break;
      }
      case 'set-animation-state': {
        const value = resolveActionValue(action, next, trigger);
        if (value !== undefined) {
          if (!next.animationState[action.target]) {
            next.animationState[action.target] = {};
          }
          next.animationState[action.target][action.state] = value;
        }
        break;
      }
      default: {
        const exhaustive: never = action;
        throw new Error(`Unsupported runtime action: ${JSON.stringify(exhaustive)}`);
      }
    }
  }

  return next;
}

export function dispatchRuntimeTrigger(
  scene: Scene,
  state: SceneRuntimeState,
  trigger: RuntimeTriggerEvent,
): SceneRuntimeState {
  const matchedEffects = scene.interactions
    .filter((rule: InteractionRule) => matchesTrigger(rule.trigger, trigger))
    .flatMap((rule) => rule.effects);

  if (matchedEffects.length === 0) {
    return state;
  }

  return applyRuntimeActions(state, matchedEffects, trigger);
}

export function runNextTimelineStep(scene: Scene, state: SceneRuntimeState): SceneRuntimeState {
  if (state.stepIndex >= scene.timeline.length) {
    return state;
  }

  const step = scene.timeline[state.stepIndex];
  const withStepAction = applyRuntimeActions(state, step.actions, { type: 'step-enter', stepId: step.id });
  const withEffects = dispatchRuntimeTrigger(scene, withStepAction, { type: 'step-enter', stepId: step.id });

  return {
    ...withEffects,
    stepIndex: state.stepIndex + 1,
  };
}

export function runTimelineToStep(scene: Scene, targetStepIndex: number): SceneRuntimeState {
  const clampedTarget = Math.max(0, Math.min(scene.timeline.length, Math.floor(targetStepIndex)));
  let runtime = buildInitialSceneRuntime(scene);

  for (let index = 0; index < clampedTarget; index += 1) {
    runtime = runNextTimelineStep(scene, runtime);
  }

  return runtime;
}

export function runPreviousTimelineStep(scene: Scene, state: SceneRuntimeState): SceneRuntimeState {
  if (state.stepIndex <= 0) {
    return state;
  }
  return runTimelineToStep(scene, state.stepIndex - 1);
}

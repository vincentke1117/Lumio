'use client';

import { Children, useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { defaultRegistry } from '@lumio/animations';
import type { PrimitiveValue, Scene, SceneBlock } from '@lumio/shared';
import { cn } from '@/lib/utils';
import {
  buildInitialSceneRuntime,
  dispatchRuntimeTrigger,
  runPreviousTimelineStep,
  runTimelineToStep,
  runNextTimelineStep,
  updateControlValue,
  type SceneRuntimeState,
} from '@/lib/runtime/scene-runtime';

interface SceneInteractionsProps {
  scene: Scene;
  active?: boolean;
}

function toCssLength(value: number | string | undefined): number | string | undefined {
  if (typeof value === 'number') {
    return `${value}px`;
  }
  return value;
}

function toBlockStyle(block: SceneBlock): CSSProperties {
  const style = block.style;
  const isAbsolute = style.x !== undefined || style.y !== undefined;

  return {
    position: isAbsolute ? 'absolute' : 'relative',
    left: style.x,
    top: style.y,
    width: toCssLength(style.width),
    height: toCssLength(style.height),
    opacity: style.opacity,
    zIndex: style.zIndex,
    transform: style.rotate !== undefined ? `rotate(${style.rotate}deg)` : undefined,
    color: style.color,
    backgroundColor: style.backgroundColor,
    borderColor: style.borderColor,
    borderWidth: style.borderWidth,
    borderRadius: style.borderRadius,
    padding: style.padding,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    textAlign: style.textAlign,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
  };
}

function coerceNumber(value: PrimitiveValue | undefined, fallback: number): number {
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }
  return fallback;
}

function coerceBoolean(value: PrimitiveValue | undefined, fallback: boolean): boolean {
  if (typeof value === 'boolean') {
    return value;
  }
  return fallback;
}

function resolveAnimationParams(
  block: Extract<SceneBlock, { type: 'animation' }>,
  runtime: SceneRuntimeState,
): Record<string, unknown> {
  const params: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(block.params)) {
    if (typeof value === 'string' && value.startsWith('$control:')) {
      const controlKey = value.slice('$control:'.length);
      params[key] = runtime.controls[controlKey] ?? value;
      continue;
    }
    params[key] = value;
  }

  const overrides = runtime.animationState[block.id] ?? {};
  return { ...params, ...overrides };
}

function getLayoutClass(layout: Scene['layout']): string {
  switch (layout) {
    case 'split-left':
    case 'split-right':
    case 'two-column':
      return 'grid grid-cols-1 gap-4 md:grid-cols-2';
    case 'title':
      return 'grid grid-cols-1 gap-3';
    case 'full':
    default:
      return 'grid grid-cols-1 gap-4';
  }
}

export function SceneInteractions({ scene, active = true }: SceneInteractionsProps) {
  const initialState = useMemo(() => buildInitialSceneRuntime(scene), [scene]);
  const [runtime, setRuntime] = useState<SceneRuntimeState>(initialState);

  useEffect(() => {
    if (active) {
      setRuntime(buildInitialSceneRuntime(scene));
    }
  }, [active, scene]);

  const triggerBlockClick = useCallback(
    (source: string) => {
      setRuntime((prev) => dispatchRuntimeTrigger(scene, prev, { type: 'click', source }));
    },
    [scene],
  );

  const triggerBlockHover = useCallback(
    (source: string) => {
      setRuntime((prev) => dispatchRuntimeTrigger(scene, prev, { type: 'hover', source }));
    },
    [scene],
  );

  const handleControlChange = useCallback(
    (source: string, valueKey: string, value: PrimitiveValue) => {
      setRuntime((prev) => {
        const withControl = updateControlValue(prev, valueKey, value);
        return dispatchRuntimeTrigger(scene, withControl, {
          type: 'control-change',
          source,
          valueKey,
          value,
        });
      });
    },
    [scene],
  );

  const handleNextStep = useCallback(() => {
    setRuntime((prev) => runNextTimelineStep(scene, prev));
  }, [scene]);

  const handlePreviousStep = useCallback(() => {
    setRuntime((prev) => runPreviousTimelineStep(scene, prev));
  }, [scene]);

  const handleResetSteps = useCallback(() => {
    setRuntime(() => buildInitialSceneRuntime(scene));
  }, [scene]);

  const handleJumpToStep = useCallback(
    (stepIndex: number) => {
      setRuntime(() => runTimelineToStep(scene, stepIndex));
    },
    [scene],
  );

  const totalSteps = scene.timeline.length;
  const currentStep = runtime.stepIndex > 0 ? scene.timeline[runtime.stepIndex - 1] : null;
  const nextStep = runtime.stepIndex < totalSteps ? scene.timeline[runtime.stepIndex] : null;

  return (
    <div className="relative h-full w-full overflow-auto rounded-xl bg-slate-900/40 p-3 text-white shadow-2xl md:overflow-hidden md:p-4">
      <div className={cn('relative min-h-full w-full content-start', getLayoutClass(scene.layout))}>
        {Children.toArray(scene.blocks.map((block, blockIndex) => {
          if (!runtime.visible.has(block.id)) {
            return null;
          }

          const blockKey = `${block.id}-${blockIndex}`;
          const sharedProps = {
            className: cn(
              'rounded-lg border border-white/10 bg-black/20 backdrop-blur-sm',
              runtime.highlighted.has(block.id) && 'ring-2 ring-sky-400',
            ),
            style: toBlockStyle(block),
            onClick: () => triggerBlockClick(block.id),
            onMouseEnter: () => triggerBlockHover(block.id),
            'data-block-id': block.id,
          } as const;

          switch (block.type) {
            case 'title':
              return (
                <h1
                  key={blockKey}
                  {...sharedProps}
                  className={cn(sharedProps.className, 'px-4 py-3 text-2xl font-bold md:text-4xl')}
                >
                  {block.content}
                </h1>
              );
            case 'paragraph':
            case 'annotation':
            case 'callout':
              return (
                <p
                  key={blockKey}
                  {...sharedProps}
                  className={cn(sharedProps.className, 'px-4 py-3 text-base leading-relaxed md:text-lg')}
                >
                  {block.content}
                </p>
              );
            case 'bullets':
              return (
                <ul
                  key={blockKey}
                  {...sharedProps}
                  className={cn(sharedProps.className, 'space-y-2 px-6 py-4 text-base md:text-lg')}
                >
                  {block.items.map((item, index) => (
                    <li key={`${block.id}-${index}`} className="list-disc">
                      {item}
                    </li>
                  ))}
                </ul>
              );
            case 'figure':
              return (
                <figure key={blockKey} {...sharedProps} className={cn(sharedProps.className, 'overflow-hidden p-2')}>
                  {block.content.src ? (
                    <img
                      src={block.content.src}
                      alt={block.content.alt ?? ''}
                      className="h-full w-full rounded object-contain"
                    />
                  ) : null}
                  {block.content.caption ? (
                    <figcaption className="px-2 py-1 text-center text-sm text-slate-300">{block.content.caption}</figcaption>
                  ) : null}
                </figure>
              );
            case 'equation':
              return (
                <pre
                  key={blockKey}
                  {...sharedProps}
                  className={cn(sharedProps.className, 'overflow-auto px-4 py-3 text-lg md:text-xl')}
                >
                  {block.latex}
                </pre>
              );
            case 'code':
              return (
                <pre
                  key={blockKey}
                  {...sharedProps}
                  className={cn(sharedProps.className, 'overflow-auto px-4 py-3 text-xs md:text-sm')}
                >
                  <code>{block.content}</code>
                </pre>
              );
            case 'animation': {
              const AnimationComponent = defaultRegistry.resolve(block.component);
              return (
                <div
                  key={blockKey}
                  {...sharedProps}
                  className={cn(sharedProps.className, 'min-h-[180px] p-3 md:min-h-[260px]')}
                >
                  {AnimationComponent ? (
                    <div className="h-full w-full overflow-hidden rounded-md">
                      <div className="h-full w-full [&_canvas]:h-full [&_canvas]:w-full [&_svg]:h-full [&_svg]:w-full">
                        <AnimationComponent params={resolveAnimationParams(block, runtime)} />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded bg-black/40 p-4 text-sm text-slate-200">
                      动画组件未注册: {block.component}
                    </div>
                  )}
                </div>
              );
            }
            case 'control': {
              const label = <span className="mb-2 text-sm text-slate-300">{block.label}</span>;
              const baseClass = cn(sharedProps.className, 'flex flex-col px-3 py-2');
              const value = runtime.controls[block.valueKey];
              const inputId = `control-${scene.id}-${block.id}`;

              if (block.controlType === 'slider') {
                const fallback = typeof block.defaultValue === 'number' ? block.defaultValue : block.min ?? 0;
                const sliderValue = coerceNumber(value, fallback);
                return (
                  <div key={blockKey} {...sharedProps} className={baseClass}>
                    <label htmlFor={inputId} className="mb-2 text-sm text-slate-300">
                      {block.label}
                    </label>
                    <input
                      id={inputId}
                      name={block.valueKey}
                      type="range"
                      min={block.min ?? 0}
                      max={block.max ?? 100}
                      step={block.step ?? 1}
                      value={sliderValue}
                      onChange={(event) => {
                        handleControlChange(block.id, block.valueKey, Number(event.target.value));
                      }}
                    />
                    <span className="mt-1 text-xs text-slate-400">{sliderValue}</span>
                  </div>
                );
              }

              if (block.controlType === 'toggle') {
                const toggleValue = coerceBoolean(value, Boolean(block.defaultValue));
                return (
                  <div key={blockKey} {...sharedProps} className={baseClass}>
                    {label}
                    <button
                      type="button"
                      className={cn(
                        'rounded border border-white/15 px-3 py-1 text-sm',
                        toggleValue ? 'bg-sky-500/30 text-sky-100' : 'bg-black/20 text-slate-300',
                      )}
                      onClick={() => handleControlChange(block.id, block.valueKey, !toggleValue)}
                    >
                      {toggleValue ? '开' : '关'}
                    </button>
                  </div>
                );
              }

              return (
                <div key={blockKey} {...sharedProps} className={baseClass}>
                  {label}
                  <button
                    type="button"
                    className="rounded border border-white/15 bg-black/20 px-3 py-1 text-sm text-slate-100"
                    onClick={() => handleControlChange(block.id, block.valueKey, Date.now())}
                  >
                    触发
                  </button>
                </div>
              );
            }
            default: {
              const exhaustive: never = block;
              throw new Error(`Unsupported block type: ${JSON.stringify(exhaustive)}`);
            }
          }
        }))}
      </div>

      {totalSteps > 0 ? (
        <div className="absolute bottom-3 left-3 right-3 rounded-lg border border-white/15 bg-black/65 p-3 backdrop-blur md:left-4 md:right-auto md:w-[26rem]">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
            <span>讲解步骤 {runtime.stepIndex}/{totalSteps}</span>
            <span>{nextStep ? `下一步: ${nextStep.label ?? nextStep.id}` : '已完成全部步骤'}</span>
          </div>

          {currentStep ? (
            <p className="mb-2 text-xs text-sky-200">当前步骤: {currentStep.label ?? currentStep.id}</p>
          ) : (
            <p className="mb-2 text-xs text-slate-300">当前步骤: 初始状态</p>
          )}

          <div className="mb-2 flex gap-2">
            <button
              type="button"
              className="rounded border border-white/20 px-3 py-1 text-xs text-white disabled:cursor-not-allowed disabled:opacity-40"
              onClick={handlePreviousStep}
              disabled={runtime.stepIndex === 0}
            >
              上一步
            </button>
            <button
              type="button"
              className="rounded border border-white/20 px-3 py-1 text-xs text-white disabled:cursor-not-allowed disabled:opacity-40"
              onClick={handleNextStep}
              disabled={runtime.stepIndex >= totalSteps}
            >
              下一步
            </button>
            <button
              type="button"
              className="rounded border border-white/20 px-3 py-1 text-xs text-white disabled:cursor-not-allowed disabled:opacity-40"
              onClick={handleResetSteps}
              disabled={runtime.stepIndex === 0}
            >
              重置
            </button>
          </div>

          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              className={cn(
                'rounded border px-2 py-1 text-[11px] transition',
                runtime.stepIndex === 0
                  ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                  : 'border-white/20 text-slate-200 hover:bg-white/10',
              )}
              onClick={() => handleJumpToStep(0)}
            >
              初始
            </button>
            {scene.timeline.map((step, index) => {
              const appliedIndex = index + 1;
              return (
                <button
                  key={`${scene.id}-step-${step.id}-${index}`}
                  type="button"
                  className={cn(
                    'rounded border px-2 py-1 text-[11px] transition',
                    runtime.stepIndex === appliedIndex
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-white/20 text-slate-200 hover:bg-white/10',
                  )}
                  onClick={() => handleJumpToStep(appliedIndex)}
                  title={step.label ?? step.id}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { nanoid } from 'nanoid';
import {
  isSceneDeckDocument,
  type InteractionTrigger,
  type PrimitiveValue,
  type RuntimeAction,
  type RuntimeStateDefaults,
  type Scene,
} from '@lumio/shared';
import { Plus, Trash2 } from 'lucide-react';
import { useEditorStore } from '@/stores/slideshowStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const ACTION_TYPES: RuntimeAction['type'][] = [
  'show',
  'hide',
  'highlight',
  'set-control',
  'set-animation-state',
];

const TRIGGER_TYPES: InteractionTrigger['type'][] = [
  'step-enter',
  'hover',
  'click',
  'control-change',
];

function parsePrimitiveInput(raw: string): PrimitiveValue {
  const value = raw.trim();
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(value)) {
    return Number(value);
  }
  return raw;
}

function formatPrimitiveValue(value: PrimitiveValue | undefined): string {
  if (value === undefined) {
    return '';
  }
  if (value === null) {
    return 'null';
  }
  return String(value);
}

function unique<T>(items: T[]): T[] {
  return Array.from(new Set(items));
}

function ensureStateDefaults(scene: Scene): RuntimeStateDefaults {
  return {
    visible: unique(scene.stateDefaults?.visible ?? scene.blocks.map((block) => block.id)),
    highlighted: unique(scene.stateDefaults?.highlighted ?? []),
    controls: { ...(scene.stateDefaults?.controls ?? {}) },
  };
}

function createDefaultAction(type: RuntimeAction['type'], fallbackTarget: string): RuntimeAction {
  if (type === 'show' || type === 'hide' || type === 'highlight') {
    return {
      type,
      target: fallbackTarget,
    };
  }

  if (type === 'set-control') {
    return {
      type,
      key: 'controlKey',
      value: 0,
    };
  }

  return {
    type: 'set-animation-state',
    target: fallbackTarget,
    state: 'value',
    value: 0,
  };
}

function createDefaultTrigger(type: InteractionTrigger['type'], fallbackSource: string): InteractionTrigger {
  if (type === 'step-enter') {
    return {
      type: 'step-enter',
      stepId: 'step-id',
    };
  }

  if (type === 'hover' || type === 'click') {
    return {
      type,
      source: fallbackSource,
    };
  }

  return {
    type: 'control-change',
    source: fallbackSource,
    valueKey: '',
  };
}

function ActionEditor({
  action,
  blockIds,
  onChange,
  onRemove,
}: {
  action: RuntimeAction;
  blockIds: string[];
  onChange: (next: RuntimeAction) => void;
  onRemove: () => void;
}) {
  const fallbackTarget = blockIds[0] ?? '';

  return (
    <div className="space-y-2 rounded border border-slate-200 bg-white p-2">
      <div className="flex items-center gap-2">
        <Label className="min-w-10 text-[11px] text-slate-500">动作</Label>
        <select
          value={action.type}
          onChange={(event) => onChange(createDefaultAction(event.target.value as RuntimeAction['type'], fallbackTarget))}
          className="h-8 flex-1 rounded border border-input bg-background px-2 text-xs"
        >
          {ACTION_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={onRemove}>
          <Trash2 className="h-3.5 w-3.5 text-red-500" />
        </Button>
      </div>

      {(action.type === 'show' || action.type === 'hide' || action.type === 'highlight') && (
        <div className="grid grid-cols-[70px_1fr] items-center gap-2">
          <Label className="text-[11px] text-slate-500">目标块</Label>
          <Input
            value={action.target}
            placeholder={fallbackTarget || 'block-id'}
            onChange={(event) => onChange({ ...action, target: event.target.value })}
            className="h-8 text-xs"
          />
        </div>
      )}

      {action.type === 'set-control' && (
        <>
          <div className="grid grid-cols-[70px_1fr] items-center gap-2">
            <Label className="text-[11px] text-slate-500">控制键</Label>
            <Input
              value={action.key}
              onChange={(event) => onChange({ ...action, key: event.target.value })}
              className="h-8 text-xs"
            />
          </div>
          <div className="grid grid-cols-[70px_1fr] items-center gap-2">
            <Label className="text-[11px] text-slate-500">值</Label>
            <Input
              value={formatPrimitiveValue(action.value)}
              placeholder="数字 / 字符串 / true / false"
              onChange={(event) =>
                onChange({
                  ...action,
                  value: parsePrimitiveInput(event.target.value),
                })
              }
              className="h-8 text-xs"
            />
          </div>
          <div className="grid grid-cols-[70px_1fr] items-center gap-2">
            <Label className="text-[11px] text-slate-500">valueFrom</Label>
            <Input
              value={action.valueFrom ?? ''}
              placeholder="可选，例如 speed"
              onChange={(event) =>
                onChange({
                  ...action,
                  valueFrom: event.target.value.trim() ? event.target.value : undefined,
                })
              }
              className="h-8 text-xs"
            />
          </div>
        </>
      )}

      {action.type === 'set-animation-state' && (
        <>
          <div className="grid grid-cols-[70px_1fr] items-center gap-2">
            <Label className="text-[11px] text-slate-500">目标块</Label>
            <Input
              value={action.target}
              placeholder={fallbackTarget || 'animation-id'}
              onChange={(event) => onChange({ ...action, target: event.target.value })}
              className="h-8 text-xs"
            />
          </div>
          <div className="grid grid-cols-[70px_1fr] items-center gap-2">
            <Label className="text-[11px] text-slate-500">状态键</Label>
            <Input
              value={action.state}
              placeholder="state-key"
              onChange={(event) => onChange({ ...action, state: event.target.value })}
              className="h-8 text-xs"
            />
          </div>
          <div className="grid grid-cols-[70px_1fr] items-center gap-2">
            <Label className="text-[11px] text-slate-500">值</Label>
            <Input
              value={formatPrimitiveValue(action.value)}
              placeholder="数字 / 字符串 / true / false"
              onChange={(event) =>
                onChange({
                  ...action,
                  value: parsePrimitiveInput(event.target.value),
                })
              }
              className="h-8 text-xs"
            />
          </div>
          <div className="grid grid-cols-[70px_1fr] items-center gap-2">
            <Label className="text-[11px] text-slate-500">valueFrom</Label>
            <Input
              value={action.valueFrom ?? ''}
              placeholder="可选，例如 graphMax"
              onChange={(event) =>
                onChange({
                  ...action,
                  valueFrom: event.target.value.trim() ? event.target.value : undefined,
                })
              }
              className="h-8 text-xs"
            />
          </div>
        </>
      )}
    </div>
  );
}

function TriggerEditor({
  trigger,
  blockIds,
  onChange,
}: {
  trigger: InteractionTrigger;
  blockIds: string[];
  onChange: (next: InteractionTrigger) => void;
}) {
  const fallbackSource = blockIds[0] ?? '';

  return (
    <div className="space-y-2 rounded border border-slate-200 bg-white p-2">
      <div className="grid grid-cols-[70px_1fr] items-center gap-2">
        <Label className="text-[11px] text-slate-500">触发器</Label>
        <select
          value={trigger.type}
          onChange={(event) => onChange(createDefaultTrigger(event.target.value as InteractionTrigger['type'], fallbackSource))}
          className="h-8 rounded border border-input bg-background px-2 text-xs"
        >
          {TRIGGER_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {trigger.type === 'step-enter' && (
        <div className="grid grid-cols-[70px_1fr] items-center gap-2">
          <Label className="text-[11px] text-slate-500">stepId</Label>
          <Input
            value={trigger.stepId}
            onChange={(event) => onChange({ ...trigger, stepId: event.target.value })}
            className="h-8 text-xs"
          />
        </div>
      )}

      {(trigger.type === 'hover' || trigger.type === 'click') && (
        <div className="grid grid-cols-[70px_1fr] items-center gap-2">
          <Label className="text-[11px] text-slate-500">source</Label>
          <Input
            value={trigger.source}
            placeholder={fallbackSource || 'source-id'}
            onChange={(event) => onChange({ ...trigger, source: event.target.value })}
            className="h-8 text-xs"
          />
        </div>
      )}

      {trigger.type === 'control-change' && (
        <>
          <div className="grid grid-cols-[70px_1fr] items-center gap-2">
            <Label className="text-[11px] text-slate-500">source</Label>
            <Input
              value={trigger.source}
              placeholder={fallbackSource || 'control-id'}
              onChange={(event) => onChange({ ...trigger, source: event.target.value })}
              className="h-8 text-xs"
            />
          </div>
          <div className="grid grid-cols-[70px_1fr] items-center gap-2">
            <Label className="text-[11px] text-slate-500">valueKey</Label>
            <Input
              value={trigger.valueKey ?? ''}
              placeholder="可选"
              onChange={(event) =>
                onChange({
                  ...trigger,
                  valueKey: event.target.value.trim() ? event.target.value : undefined,
                })
              }
              className="h-8 text-xs"
            />
          </div>
        </>
      )}
    </div>
  );
}

export function SceneRuntimePanel() {
  const { sourceDocument, currentSlideIndex, updateCurrentScene } = useEditorStore();
  const [newControlKey, setNewControlKey] = useState('');

  const scene = useMemo(() => {
    if (!sourceDocument || !isSceneDeckDocument(sourceDocument)) {
      return null;
    }
    return sourceDocument.scenes[currentSlideIndex] ?? null;
  }, [sourceDocument, currentSlideIndex]);

  if (!sourceDocument || !isSceneDeckDocument(sourceDocument)) {
    return (
      <div className="p-3 text-xs text-muted-foreground">
        当前课件使用 legacy 结构，教学 runtime 编排仅对 Scene Deck 生效。
      </div>
    );
  }

  if (!scene) {
    return <div className="p-3 text-xs text-muted-foreground">当前场景不存在。</div>;
  }

  const blockIds = scene.blocks.map((block) => block.id);
  const fallbackTarget = blockIds[0] ?? '';
  const defaults = ensureStateDefaults(scene);
  const controlKeys = unique([
    ...scene.blocks
      .filter((block): block is Extract<Scene['blocks'][number], { type: 'control' }> => block.type === 'control')
      .map((block) => block.valueKey),
    ...Object.keys(defaults.controls),
  ]);

  const mutateScene = (mutator: (current: Scene) => Scene) => {
    updateCurrentScene((current) => {
      if (current.id !== scene.id) {
        return current;
      }
      return mutator(current);
    });
  };

  return (
    <div className="p-3">
      <div className="mb-3 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600">
        场景: <span className="font-mono">{scene.id}</span> · {scene.kind}
      </div>

      <Tabs defaultValue="timeline">
        <TabsList className="mb-3 grid w-full grid-cols-3">
          <TabsTrigger value="timeline">步骤</TabsTrigger>
          <TabsTrigger value="interactions">联动</TabsTrigger>
          <TabsTrigger value="state">默认态</TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Timeline steps: {scene.timeline.length}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() =>
                mutateScene((current) => ({
                  ...current,
                  timeline: [
                    ...current.timeline,
                    {
                      id: `step-${nanoid(6)}`,
                      label: `步骤 ${current.timeline.length + 1}`,
                      actions: [createDefaultAction('highlight', fallbackTarget)],
                    },
                  ],
                }))
              }
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              添加步骤
            </Button>
          </div>

          {scene.timeline.length === 0 ? (
            <div className="rounded border border-dashed border-slate-300 p-3 text-xs text-muted-foreground">
              还没有步骤，添加后即可配置逐步讲解动作。
            </div>
          ) : null}

          {scene.timeline.map((step, stepIndex) => (
            <div key={`${step.id}-${stepIndex}`} className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-2">
              <div className="grid grid-cols-[52px_1fr_auto] items-center gap-2">
                <Label className="text-[11px] text-slate-500">ID</Label>
                <Input
                  value={step.id}
                  onChange={(event) =>
                    mutateScene((current) => ({
                      ...current,
                      timeline: current.timeline.map((entry, index) =>
                        index === stepIndex ? { ...entry, id: event.target.value } : entry,
                      ),
                    }))
                  }
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() =>
                    mutateScene((current) => ({
                      ...current,
                      timeline: current.timeline.filter((_, index) => index !== stepIndex),
                    }))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                </Button>
              </div>

              <div className="grid grid-cols-[52px_1fr] items-center gap-2">
                <Label className="text-[11px] text-slate-500">标签</Label>
                <Input
                  value={step.label ?? ''}
                  placeholder="可选：例如 引出核心概念"
                  onChange={(event) =>
                    mutateScene((current) => ({
                      ...current,
                      timeline: current.timeline.map((entry, index) =>
                        index === stepIndex
                          ? {
                              ...entry,
                              label: event.target.value.trim() ? event.target.value : undefined,
                            }
                          : entry,
                      ),
                    }))
                  }
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] text-slate-500">Actions</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() =>
                      mutateScene((current) => ({
                        ...current,
                        timeline: current.timeline.map((entry, index) =>
                          index === stepIndex
                            ? {
                                ...entry,
                                actions: [...entry.actions, createDefaultAction('show', fallbackTarget)],
                              }
                            : entry,
                        ),
                      }))
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    动作
                  </Button>
                </div>

                {step.actions.map((action, actionIndex) => (
                  <ActionEditor
                    key={`${step.id}-action-${actionIndex}`}
                    action={action}
                    blockIds={blockIds}
                    onChange={(nextAction) =>
                      mutateScene((current) => ({
                        ...current,
                        timeline: current.timeline.map((entry, index) =>
                          index === stepIndex
                            ? {
                                ...entry,
                                actions: entry.actions.map((effect, idx) =>
                                  idx === actionIndex ? nextAction : effect,
                                ),
                              }
                            : entry,
                        ),
                      }))
                    }
                    onRemove={() =>
                      mutateScene((current) => ({
                        ...current,
                        timeline: current.timeline.map((entry, index) =>
                          index === stepIndex
                            ? {
                                ...entry,
                                actions: entry.actions.filter((_, idx) => idx !== actionIndex),
                              }
                            : entry,
                        ),
                      }))
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="interactions" className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Rules: {scene.interactions.length}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() =>
                mutateScene((current) => ({
                  ...current,
                  interactions: [
                    ...current.interactions,
                    {
                      id: `rule-${nanoid(6)}`,
                      trigger: createDefaultTrigger('click', fallbackTarget),
                      effects: [createDefaultAction('highlight', fallbackTarget)],
                    },
                  ],
                }))
              }
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              添加规则
            </Button>
          </div>

          {scene.interactions.length === 0 ? (
            <div className="rounded border border-dashed border-slate-300 p-3 text-xs text-muted-foreground">
              还没有联动规则。可从 hover/click/control-change 开始配置。
            </div>
          ) : null}

          {scene.interactions.map((rule, ruleIndex) => (
            <div key={`${rule.id}-${ruleIndex}`} className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-2">
              <div className="grid grid-cols-[52px_1fr_auto] items-center gap-2">
                <Label className="text-[11px] text-slate-500">ID</Label>
                <Input
                  value={rule.id}
                  onChange={(event) =>
                    mutateScene((current) => ({
                      ...current,
                      interactions: current.interactions.map((entry, index) =>
                        index === ruleIndex ? { ...entry, id: event.target.value } : entry,
                      ),
                    }))
                  }
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() =>
                    mutateScene((current) => ({
                      ...current,
                      interactions: current.interactions.filter((_, index) => index !== ruleIndex),
                    }))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                </Button>
              </div>

              <TriggerEditor
                trigger={rule.trigger}
                blockIds={blockIds}
                onChange={(nextTrigger) =>
                  mutateScene((current) => ({
                    ...current,
                    interactions: current.interactions.map((entry, index) =>
                      index === ruleIndex ? { ...entry, trigger: nextTrigger } : entry,
                    ),
                  }))
                }
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] text-slate-500">Effects</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() =>
                      mutateScene((current) => ({
                        ...current,
                        interactions: current.interactions.map((entry, index) =>
                          index === ruleIndex
                            ? {
                                ...entry,
                                effects: [...entry.effects, createDefaultAction('highlight', fallbackTarget)],
                              }
                            : entry,
                        ),
                      }))
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Effect
                  </Button>
                </div>

                {rule.effects.map((effect, effectIndex) => (
                  <ActionEditor
                    key={`${rule.id}-effect-${effectIndex}`}
                    action={effect}
                    blockIds={blockIds}
                    onChange={(nextEffect) =>
                      mutateScene((current) => ({
                        ...current,
                        interactions: current.interactions.map((entry, index) =>
                          index === ruleIndex
                            ? {
                                ...entry,
                                effects: entry.effects.map((item, idx) => (idx === effectIndex ? nextEffect : item)),
                              }
                            : entry,
                        ),
                      }))
                    }
                    onRemove={() =>
                      mutateScene((current) => ({
                        ...current,
                        interactions: current.interactions.map((entry, index) =>
                          index === ruleIndex
                            ? {
                                ...entry,
                                effects: entry.effects.filter((_, idx) => idx !== effectIndex),
                              }
                            : entry,
                        ),
                      }))
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="state" className="space-y-3">
          <div className="rounded border border-slate-200 bg-slate-50 p-2">
            <Label className="mb-2 block text-[11px] text-slate-500">可见块 (visible)</Label>
            <div className="space-y-1">
              {scene.blocks.map((block) => {
                const checked = defaults.visible.includes(block.id);
                return (
                  <label key={`visible-${block.id}`} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => {
                        const next = event.target.checked
                          ? unique([...defaults.visible, block.id])
                          : defaults.visible.filter((id) => id !== block.id);
                        mutateScene((current) => ({
                          ...current,
                          stateDefaults: {
                            ...ensureStateDefaults(current),
                            visible: next,
                          },
                        }));
                      }}
                    />
                    <span className="font-mono">{block.id}</span>
                    <span className="text-[11px] text-slate-500">({block.type})</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-2">
            <Label className="mb-2 block text-[11px] text-slate-500">高亮块 (highlighted)</Label>
            <div className="space-y-1">
              {scene.blocks.map((block) => {
                const checked = defaults.highlighted.includes(block.id);
                return (
                  <label key={`highlight-${block.id}`} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => {
                        const next = event.target.checked
                          ? unique([...defaults.highlighted, block.id])
                          : defaults.highlighted.filter((id) => id !== block.id);
                        mutateScene((current) => ({
                          ...current,
                          stateDefaults: {
                            ...ensureStateDefaults(current),
                            highlighted: next,
                          },
                        }));
                      }}
                    />
                    <span className="font-mono">{block.id}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 rounded border border-slate-200 bg-slate-50 p-2">
            <Label className="block text-[11px] text-slate-500">控制默认值 (controls)</Label>
            {controlKeys.length === 0 ? (
              <p className="text-xs text-muted-foreground">当前场景无 control block，可手动新增 key。</p>
            ) : null}

            {controlKeys.map((key) => (
              <div key={`control-${key}`} className="grid grid-cols-[90px_1fr_auto] items-center gap-2">
                <Label className="truncate text-[11px] text-slate-500">{key}</Label>
                <Input
                  value={formatPrimitiveValue(defaults.controls[key])}
                  placeholder="数字 / 字符串 / true / false / null"
                  onChange={(event) =>
                    mutateScene((current) => ({
                      ...current,
                      stateDefaults: {
                        ...ensureStateDefaults(current),
                        controls: {
                          ...ensureStateDefaults(current).controls,
                          [key]: parsePrimitiveInput(event.target.value),
                        },
                      },
                    }))
                  }
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() =>
                    mutateScene((current) => {
                      const base = ensureStateDefaults(current);
                      const nextControls = { ...base.controls };
                      delete nextControls[key];
                      return {
                        ...current,
                        stateDefaults: {
                          ...base,
                          controls: nextControls,
                        },
                      };
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                </Button>
              </div>
            ))}

            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Input
                value={newControlKey}
                placeholder="新增 key，例如 speed"
                onChange={(event) => setNewControlKey(event.target.value)}
                className="h-8 text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() => {
                  const key = newControlKey.trim();
                  if (!key || controlKeys.includes(key)) {
                    return;
                  }

                  mutateScene((current) => {
                    const base = ensureStateDefaults(current);
                    return {
                      ...current,
                      stateDefaults: {
                        ...base,
                        controls: {
                          ...base.controls,
                          [key]: 0,
                        },
                      },
                    };
                  });
                  setNewControlKey('');
                }}
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                添加
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}


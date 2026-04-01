'use client';

import { useMemo, useState } from 'react';
import { defaultRegistry } from '@lumio/animations';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useEditorStore } from '@/stores/slideshowStore';
import type { SlideElement } from '@lumio/shared';

const TRANSITIONS = ['fade', 'slide-left', 'slide-right', 'zoom', 'none'] as const;
const LAYOUTS = ['full', 'split-left', 'split-right', 'two-column', 'title'] as const;

export function PropertyPanel() {
  const [newParamKey, setNewParamKey] = useState('');
  const [newParamType, setNewParamType] = useState<'number' | 'string' | 'boolean'>('number');
  const { slideshow, currentSlideIndex, selectedElementId, updateElement, updateSlideSettings } = useEditorStore();

  const animationEntries = useMemo(() => defaultRegistry.list(), []);

  if (!slideshow) return null;

  const slide = slideshow.slides[currentSlideIndex];
  if (!slide) return null;
  const transitionId = `slide-transition-${slide.id}`;
  const layoutId = `slide-layout-${slide.id}`;

  const selectedElement = slide.elements.find((element: SlideElement) => element.id === selectedElementId);
  const selectedAnimation =
    selectedElement?.type === 'animation'
      ? animationEntries.find((entry) => entry.name === selectedElement.component)
      : null;

  return (
    <div className="p-4">
      <Tabs defaultValue={selectedElement ? 'element' : 'slide'}>
        <TabsList className="mb-4 w-full">
          <TabsTrigger value="slide" className="flex-1">
            幻灯片
          </TabsTrigger>
          <TabsTrigger value="element" className="flex-1" disabled={!selectedElement}>
            元素
          </TabsTrigger>
        </TabsList>

        <TabsContent value="slide" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={transitionId} className="text-xs">
              过渡效果
            </Label>
            <select
              id={transitionId}
              name="slideTransition"
              value={slide.transition}
              onChange={(event) => updateSlideSettings(slide.id, { transition: event.target.value as typeof slide.transition })}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
            >
              {TRANSITIONS.map((transition) => (
                <option key={transition} value={transition}>
                  {transition}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor={layoutId} className="text-xs">
              布局
            </Label>
            <select
              id={layoutId}
              name="slideLayout"
              value={slide.layout}
              onChange={(event) => updateSlideSettings(slide.id, { layout: event.target.value as typeof slide.layout })}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
            >
              {LAYOUTS.map((layout) => (
                <option key={layout} value={layout}>
                  {layout}
                </option>
              ))}
            </select>
          </div>
        </TabsContent>

        <TabsContent value="element" className="space-y-4">
          {selectedElement ? (
            <>
              <div className="space-y-2">
                <Label className="text-xs">类型</Label>
                <p className="text-sm text-muted-foreground">{selectedElement.type}</p>
              </div>

              {(selectedElement.type === 'text' || selectedElement.type === 'heading') && (
                <>
                  <div className="space-y-2">
                    <Label className="text-xs">内容</Label>
                    <Input
                      value={selectedElement.content}
                      onChange={(event) => updateElement(slide.id, selectedElement.id, { content: event.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">字号</Label>
                    <Slider
                      min={12}
                      max={72}
                      step={2}
                      value={[typeof selectedElement.style.fontSize === 'number' ? selectedElement.style.fontSize : 16]}
                      onValueChange={([value]) =>
                        updateElement(slide.id, selectedElement.id, {
                          style: {
                            ...selectedElement.style,
                            fontSize: value,
                          },
                        })
                      }
                    />
                  </div>
                </>
              )}

              {selectedElement.type === 'image' && (
                <>
                  <div className="space-y-2">
                    <Label className="text-xs">图片地址</Label>
                    <Input
                      value={selectedElement.src}
                      placeholder="https://..."
                      onChange={(event) => updateElement(slide.id, selectedElement.id, { src: event.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">替代文本</Label>
                    <Input
                      value={selectedElement.alt}
                      placeholder="图片说明"
                      onChange={(event) => updateElement(slide.id, selectedElement.id, { alt: event.target.value })}
                    />
                  </div>
                </>
              )}

              {selectedElement.type === 'animation' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor={`animation-component-${selectedElement.id}`} className="text-xs">
                      组件
                    </Label>
                    <select
                      id={`animation-component-${selectedElement.id}`}
                      name={`animation-component-${selectedElement.id}`}
                      value={selectedElement.component}
                      onChange={(event) => {
                        const next = animationEntries.find((entry) => entry.name === event.target.value);
                        updateElement(slide.id, selectedElement.id, {
                          component: event.target.value,
                          renderer: next?.renderer ?? selectedElement.renderer,
                          // Reset params when switching component to avoid stale keys from previous component.
                          params: {},
                        });
                      }}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                    >
                      {animationEntries.map((entry) => (
                        <option key={entry.name} value={entry.name}>
                          {entry.name} ({entry.subject})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">渲染器</Label>
                    <Input value={selectedElement.renderer} readOnly />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">参数</Label>
                    <div className="space-y-2 rounded-md border p-2">
                      {Object.entries(selectedElement.params).length === 0 ? (
                        <p className="text-xs text-muted-foreground">暂无参数，可在下方新增。</p>
                      ) : null}

                      {Object.entries(selectedElement.params).map(([key, value]) => {
                        if (typeof value === 'number') {
                          return (
                            <div key={key} className="space-y-1">
                              <Label className="text-[11px]">{key}</Label>
                              <Input
                                type="number"
                                value={value}
                                onChange={(event) =>
                                  updateElement(slide.id, selectedElement.id, {
                                    params: {
                                      ...selectedElement.params,
                                      [key]: Number(event.target.value),
                                    },
                                  })
                                }
                              />
                            </div>
                          );
                        }

                        if (typeof value === 'boolean') {
                          const checkboxId = `anim-param-${selectedElement.id}-${key}`;
                          return (
                            <div key={key} className="flex items-center justify-between text-xs">
                              <Label htmlFor={checkboxId} className="text-[11px]">
                                {key}
                              </Label>
                              <input
                                id={checkboxId}
                                name={checkboxId}
                                type="checkbox"
                                checked={value}
                                onChange={(event) =>
                                  updateElement(slide.id, selectedElement.id, {
                                    params: {
                                      ...selectedElement.params,
                                      [key]: event.target.checked,
                                    },
                                  })
                                }
                              />
                            </div>
                          );
                        }

                        return (
                          <div key={key} className="space-y-1">
                            <Label className="text-[11px]">{key}</Label>
                            <Input
                              value={String(value)}
                              onChange={(event) =>
                                updateElement(slide.id, selectedElement.id, {
                                  params: {
                                    ...selectedElement.params,
                                    [key]: event.target.value,
                                  },
                                })
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">新增参数</Label>
                    <div className="grid grid-cols-[1fr_auto] gap-2">
                      <Input
                        placeholder="参数名，例如 speed"
                        value={newParamKey}
                        onChange={(event) => setNewParamKey(event.target.value)}
                      />
                      <select
                        id={`new-param-type-${selectedElement.id}`}
                        name={`new-param-type-${selectedElement.id}`}
                        value={newParamType}
                        onChange={(event) => setNewParamType(event.target.value as typeof newParamType)}
                        className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                      >
                        <option value="number">number</option>
                        <option value="string">string</option>
                        <option value="boolean">boolean</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      className="w-full rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground hover:bg-muted"
                      onClick={() => {
                        const key = newParamKey.trim();
                        if (!key) return;

                        const value = newParamType === 'number' ? 0 : newParamType === 'boolean' ? false : '';
                        updateElement(slide.id, selectedElement.id, {
                          params: {
                            ...selectedElement.params,
                            [key]: value,
                          },
                        });
                        setNewParamKey('');
                      }}
                    >
                      添加参数
                    </button>
                  </div>

                  {selectedAnimation ? (
                    <div className="rounded-md bg-muted p-2 text-xs text-muted-foreground">
                      <p className="font-medium text-foreground">{selectedAnimation.name}</p>
                      <p>{selectedAnimation.description}</p>
                    </div>
                  ) : null}
                </>
              )}
            </>
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">在左侧图层中选择元素进行编辑</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

'use client';

import { useEditorStore } from '@/stores/slideshowStore';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { SlideElement } from '@lumio/shared';

const TRANSITIONS = ['fade', 'slide-left', 'slide-right', 'zoom', 'none'] as const;
const LAYOUTS = ['full', 'two-column', 'title-content', 'blank'] as const;

export function PropertyPanel() {
  const { slideshow, currentSlideIndex, selectedElementId, updateElement, updateSlideSettings } =
    useEditorStore();

  if (!slideshow) return null;

  const slide = slideshow.slides[currentSlideIndex];
  const selectedElement = slide?.elements.find((e: SlideElement) => e.id === selectedElementId);

  return (
    <div className="p-4">
      <Tabs defaultValue={selectedElement ? 'element' : 'slide'}>
        <TabsList className="w-full mb-4">
          <TabsTrigger value="slide" className="flex-1">幻灯片</TabsTrigger>
          <TabsTrigger value="element" className="flex-1" disabled={!selectedElement}>
            元素
          </TabsTrigger>
        </TabsList>

        {/* Slide settings */}
        <TabsContent value="slide" className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs">过渡效果</Label>
            <select
              value={slide?.transition}
              onChange={(e) => updateSlideSettings(slide.id, { transition: e.target.value as typeof slide.transition })}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
            >
              {TRANSITIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">布局</Label>
            <select
              value={slide?.layout}
              onChange={(e) => updateSlideSettings(slide.id, { layout: e.target.value as typeof slide.layout })}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
            >
              {LAYOUTS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </TabsContent>

        {/* Element settings */}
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
                      value={selectedElement.content as string}
                      onChange={(e) =>
                        updateElement(slide.id, selectedElement.id, { content: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">字号</Label>
                    <Slider
                      min={12}
                      max={72}
                      step={2}
                      value={[(selectedElement.style as Record<string, number>).fontSize ?? 16]}
                      onValueChange={([v]) =>
                        updateElement(slide.id, selectedElement.id, {
                          style: { ...(selectedElement.style as object), fontSize: v },
                        })
                      }
                    />
                  </div>
                </>
              )}

              {selectedElement.type === 'animation' && (
                <div className="space-y-2">
                  <Label className="text-xs">组件</Label>
                  <p className="text-sm font-medium">{selectedElement.component as string}</p>
                  <p className="text-xs text-muted-foreground">动画参数配置（开发中）</p>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">点击元素进行编辑</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

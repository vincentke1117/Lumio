'use client';

import { defaultRegistry } from '@lumio/animations';
import { Button } from '@/components/ui/button';
import { createDefaultElement, elementLabel, type InsertableElementType } from '@/lib/editor-elements';
import { useEditorStore } from '@/stores/slideshowStore';
import { ChevronDown, ChevronUp, Layers, Plus, Trash2 } from 'lucide-react';
import type { SlideElement } from '@lumio/shared';

const INSERTABLES: Array<{ type: InsertableElementType; label: string }> = [
  { type: 'heading', label: '标题' },
  { type: 'text', label: '正文' },
  { type: 'animation', label: '动画' },
  { type: 'image', label: '图片' },
  { type: 'formula', label: '公式' },
  { type: 'code', label: '代码' },
];

function countAnimations(elements: SlideElement[]) {
  return elements.filter((element) => element.type === 'animation').length;
}

export function LayerPanel() {
  const {
    slideshow,
    currentSlideIndex,
    selectedElementId,
    setSelectedElement,
    addElement,
    removeElement,
    moveElementLayer,
  } = useEditorStore();

  if (!slideshow) return null;

  const slide = slideshow.slides[currentSlideIndex];
  if (!slide) return null;

  const animationCount = countAnimations(slide.elements);
  const componentCount = defaultRegistry.list().length;

  const onAddElement = (type: InsertableElementType) => {
    const element = createDefaultElement(type);
    addElement(slide.id, element);
    setSelectedElement(element.id);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b px-3 py-2 text-xs text-muted-foreground">
        <Layers className="h-3.5 w-3.5" />
        元素图层
      </div>

      <div className="grid grid-cols-3 gap-1 border-b p-2">
        {INSERTABLES.map((item) => (
          <Button key={item.type} type="button" variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => onAddElement(item.type)}>
            <Plus className="mr-1 h-3 w-3" />
            {item.label}
          </Button>
        ))}
      </div>

      <div className="border-b px-3 py-2 text-[11px] text-muted-foreground">
        当前页动画: {animationCount} | 动画组件库: {componentCount}
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {slide.elements.length === 0 ? (
          <p className="rounded border border-dashed p-3 text-xs text-muted-foreground">当前页还没有元素，点击上方按钮添加。</p>
        ) : null}

        {slide.elements.map((element, index) => {
          const selected = selectedElementId === element.id;
          return (
            <div
              key={element.id}
              className={[
                'group rounded-md border px-2 py-1.5 text-xs',
                selected ? 'border-blue-500 bg-blue-50' : 'border-transparent bg-gray-50 hover:border-gray-200',
              ].join(' ')}
            >
              <button
                type="button"
                className="w-full text-left"
                onClick={() => {
                  setSelectedElement(element.id);
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate">{elementLabel(element)}</span>
                  <span className="text-[10px] text-muted-foreground">#{index + 1}</span>
                </div>
              </button>

              <div className="mt-1 hidden items-center justify-end gap-1 group-hover:flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-5 w-5"
                  onClick={() => moveElementLayer(slide.id, element.id, 'down')}
                  title="下移一层"
                >
                  <ChevronDown className="h-3 w-3" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-5 w-5"
                  onClick={() => moveElementLayer(slide.id, element.id, 'up')}
                  title="上移一层"
                >
                  <ChevronUp className="h-3 w-3" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-5 w-5"
                  onClick={() => removeElement(slide.id, element.id)}
                  title="删除元素"
                >
                  <Trash2 className="h-3 w-3 text-destructive" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


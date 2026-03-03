'use client';

import { useEditorStore } from '@/stores/slideshowStore';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { nanoid } from 'nanoid';
import type { Slide } from '@lumio/shared';

function newSlide(): Slide {
  return {
    id: nanoid(),
    layout: 'full',
    elements: [],
    steps: [0],
    transition: 'fade',
  };
}

export function SlideList() {
  const { slideshow, currentSlideIndex, setCurrentSlide, addSlide, removeSlide, reorderSlides } =
    useEditorStore();

  if (!slideshow) return null;

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">幻灯片</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => addSlide(newSlide())}
          title="添加幻灯片"
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 space-y-1">
        {slideshow.slides.map((slide: Slide, index: number) => (
          <div
            key={slide.id}
            className={`group relative mx-2 rounded-md cursor-pointer border-2 transition-colors ${
              index === currentSlideIndex
                ? 'border-blue-500 bg-blue-50'
                : 'border-transparent hover:border-gray-200 bg-gray-50'
            }`}
            onClick={() => setCurrentSlide(index)}
            draggable
            onDragStart={(e) => e.dataTransfer.setData('text/plain', String(index))}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const fromIndex = Number(e.dataTransfer.getData('text/plain'));
              if (fromIndex !== index) reorderSlides(fromIndex, index);
            }}
          >
            {/* Slide thumbnail */}
            <div className="aspect-video bg-white rounded border flex items-center justify-center text-xs text-muted-foreground m-1">
              <span>{index + 1}</span>
            </div>

            {/* Delete button */}
            {slideshow.slides.length > 1 && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1 right-1 h-5 w-5 opacity-0 group-hover:opacity-100 bg-white/80"
                onClick={(e) => {
                  e.stopPropagation();
                  removeSlide(slide.id);
                }}
              >
                <Trash2 className="h-3 w-3 text-destructive" />
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

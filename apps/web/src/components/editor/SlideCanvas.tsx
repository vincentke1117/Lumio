'use client';

import { useRef } from 'react';
import { useEditorStore } from '@/stores/slideshowStore';
import { cn } from '@/lib/utils';
import type { SlideElement } from '@lumio/shared';

export function SlideCanvas() {
  const { slideshow, currentSlideIndex, selectedElementId, setSelectedElement, updateElement } =
    useEditorStore();
  const canvasRef = useRef<HTMLDivElement>(null);

  if (!slideshow) return null;

  const slide = slideshow.slides[currentSlideIndex];
  if (!slide) return null;

  return (
    <div
      className="relative bg-white rounded-lg shadow-lg overflow-hidden"
      style={{ aspectRatio: '16/9', maxHeight: '100%', width: '100%' }}
      onClick={() => setSelectedElement(null)}
    >
      {/* Background */}
      <div className="absolute inset-0 bg-white" />

      {/* Elements */}
      {slide.elements.map((element: SlideElement) => {
        const style = ('style' in element ? element.style : {}) as Record<string, unknown>;
        const isSelected = element.id === selectedElementId;

        const baseStyle: React.CSSProperties = {
          position: 'absolute',
          left: typeof style.x === 'number' ? `${style.x}%` : '10%',
          top: typeof style.y === 'number' ? `${style.y}%` : '10%',
          width: typeof style.width === 'number' ? `${style.width}%` : '80%',
          fontSize: typeof style.fontSize === 'number' ? style.fontSize : undefined,
          color: typeof style.color === 'string' ? style.color : undefined,
          fontWeight: typeof style.fontWeight === 'string' ? style.fontWeight as React.CSSProperties['fontWeight'] : undefined,
          cursor: 'pointer',
          userSelect: 'none',
          outline: isSelected ? '2px solid #3b82f6' : undefined,
          borderRadius: isSelected ? '2px' : undefined,
          padding: '4px',
          boxSizing: 'border-box',
        };

        if (element.type === 'heading') {
          return (
            <div
              key={element.id}
              style={baseStyle}
              onClick={(e) => { e.stopPropagation(); setSelectedElement(element.id); }}
            >
              <h2 style={{ fontSize: '2em', fontWeight: 'bold' }}>{element.content as string}</h2>
            </div>
          );
        }

        if (element.type === 'text') {
          return (
            <div
              key={element.id}
              style={baseStyle}
              onClick={(e) => { e.stopPropagation(); setSelectedElement(element.id); }}
            >
              <p>{element.content as string}</p>
            </div>
          );
        }

        if (element.type === 'animation') {
          return (
            <div
              key={element.id}
              style={{ ...baseStyle, height: typeof style.height === 'number' ? `${style.height}%` : '50%' }}
              onClick={(e) => { e.stopPropagation(); setSelectedElement(element.id); }}
              className={cn(
                'flex items-center justify-center bg-blue-50 border-2 border-dashed border-blue-200 rounded',
                isSelected && 'border-blue-500'
              )}
            >
              <div className="text-center text-sm text-blue-500">
                <div className="font-medium">{(element.component as string) ?? '动画'}</div>
                <div className="text-xs text-blue-400">点击配置参数</div>
              </div>
            </div>
          );
        }

        return null;
      })}

      {/* Slide number */}
      <div className="absolute bottom-2 right-3 text-xs text-gray-400">
        {currentSlideIndex + 1} / {slideshow.slides.length}
      </div>
    </div>
  );
}

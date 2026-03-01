import type { Slide } from '@lumio/shared';
import type { ComponentType } from 'react';
import { ElementRenderer } from './elements';

interface SlideRendererProps {
  slide: Slide;
  currentStep: number;
  animationResolver?: (name: string) => ComponentType<{ params: Record<string, unknown> }> | null;
}

export function SlideRenderer({ slide, currentStep, animationResolver }: SlideRendererProps) {
  const { layout, elements, steps } = slide;

  return (
    <div
      data-layout={layout}
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        ...getLayoutStyle(layout),
        gap: 24,
        padding: 48,
        boxSizing: 'border-box',
      }}
    >
      {elements.map((element, index) => {
        const elementStep = steps[index] ?? 0;
        const isVisible = elementStep <= currentStep;

        return (
          <div
            key={element.id}
            data-step={elementStep}
            style={{
              opacity: isVisible ? 1 : 0,
              transition: 'opacity 0.3s ease',
            }}
          >
            <ElementRenderer element={element} animationResolver={animationResolver} />
          </div>
        );
      })}
    </div>
  );
}

function getLayoutStyle(layout: string): React.CSSProperties {
  switch (layout) {
    case 'split-left':
    case 'split-right':
    case 'two-column':
      return { gridTemplateColumns: '1fr 1fr' };
    case 'title':
      return { placeItems: 'center', gridTemplateRows: '1fr' };
    case 'full':
    default:
      return { gridTemplateColumns: '1fr' };
  }
}

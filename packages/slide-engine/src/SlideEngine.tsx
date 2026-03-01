import { useEffect, type ComponentType } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { Slideshow } from '@lumio/shared';
import { useSlideEngine } from './useSlideEngine';
import { SlideRenderer } from './SlideRenderer';
import { SlideTransition } from './transitions';

interface SlideEngineProps {
  slideshow: Slideshow;
  animationResolver?: (name: string) => ComponentType<{ params: Record<string, unknown> }> | null;
  showControls?: boolean;
}

export function SlideEngine({
  slideshow,
  animationResolver,
  showControls = true,
}: SlideEngineProps) {
  const engine = useSlideEngine(slideshow);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
        case ' ':
          e.preventDefault();
          engine.next();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          engine.prev();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [engine]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: '#000',
        color: '#fff',
      }}
    >
      <AnimatePresence mode="wait">
        <SlideTransition
          key={engine.currentSlide.id}
          slideId={engine.currentSlide.id}
          transition={engine.currentSlide.transition}
        >
          <SlideRenderer
            slide={engine.currentSlide}
            currentStep={engine.currentStep}
            animationResolver={animationResolver}
          />
        </SlideTransition>
      </AnimatePresence>

      {showControls && (
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            right: 24,
            fontSize: 14,
            color: 'rgba(255,255,255,0.6)',
            fontFamily: 'monospace',
            zIndex: 10,
          }}
        >
          {engine.currentSlideIndex + 1} / {engine.totalSlides}
        </div>
      )}
    </div>
  );
}

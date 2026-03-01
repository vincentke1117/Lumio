'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useEditorStore } from '@/stores/slideshowStore';
import type { SlideshowDocument } from '@lumio/shared';
import { SlideEngine, createSlideEngine } from '@lumio/slide-engine';
import { defaultRegistry } from '@lumio/animations';
import { X, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

type PresentationViewProps = {
  slideshow: SlideshowDocument;
  onExit?: () => void;
};

export function PresentationView({ slideshow, onExit }: PresentationViewProps) {
  const engine = createSlideEngine(slideshow);
  const [state, setState] = useState(() => ({
    currentSlideIndex: engine.currentSlideIndex,
    currentStep: engine.currentStep,
    isLastStep: engine.isLastStep(),
    isFirstStep: engine.isFirstStep(),
  }));
  const [showNotes, setShowNotes] = useState(false);
  const engineRef = useRef(engine);

  const syncState = useCallback(() => {
    const e = engineRef.current;
    setState({
      currentSlideIndex: e.currentSlideIndex,
      currentStep: e.currentStep,
      isLastStep: e.isLastStep(),
      isFirstStep: e.isFirstStep(),
    });
  }, []);

  const handleNext = useCallback(() => {
    engineRef.current.next();
    syncState();
  }, [syncState]);

  const handlePrev = useCallback(() => {
    engineRef.current.prev();
    syncState();
  }, [syncState]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') onExit?.();
      if (e.key === 'n' || e.key === 'N') setShowNotes((v) => !v);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleNext, handlePrev, onExit]);

  // Touch swipe
  const touchStartX = useRef(0);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (dx < -50) handleNext();
    if (dx > 50) handlePrev();
  };

  const animationResolver = (name: string) => defaultRegistry.resolve(name);
  const currentSlide = slideshow.slides[state.currentSlideIndex];
  const notes = (currentSlide as Record<string, unknown>).speakerNotes as string | undefined;

  return (
    <div
      className="fixed inset-0 bg-black flex flex-col"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slide area */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="relative w-full" style={{ maxWidth: 'min(100%, 177.78vh)', aspectRatio: '16/9' }}>
          <SlideEngine
            slideshow={slideshow}
            animationResolver={animationResolver}
          />
        </div>
      </div>

      {/* Speaker notes overlay */}
      {showNotes && notes && (
        <div className="absolute bottom-16 left-4 right-4 bg-black/80 text-white rounded-lg p-4 text-sm max-h-32 overflow-y-auto">
          {notes}
        </div>
      )}

      {/* Controls overlay */}
      <div className="absolute bottom-0 inset-x-0 flex items-center justify-between px-6 py-3 bg-gradient-to-t from-black/60 to-transparent">
        <div className="flex items-center gap-2">
          {onExit && (
            <button onClick={onExit} className="text-white/70 hover:text-white transition-colors">
              <X className="h-5 w-5" />
            </button>
          )}
          <button
            onClick={() => setShowNotes((v) => !v)}
            className={`text-white/70 hover:text-white transition-colors ${showNotes ? 'text-white' : ''}`}
            title="备注 (N)"
          >
            <BookOpen className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-4 text-white">
          <button
            onClick={handlePrev}
            disabled={state.isFirstStep}
            className="disabled:opacity-30 hover:opacity-80 transition-opacity"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <span className="text-sm tabular-nums">
            {state.currentSlideIndex + 1} / {slideshow.slides.length}
          </span>
          <button
            onClick={handleNext}
            disabled={state.isLastStep}
            className="disabled:opacity-30 hover:opacity-80 transition-opacity"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="w-24" />
      </div>
    </div>
  );
}

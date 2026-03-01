import { useState, useCallback, useMemo } from 'react';
import type { Slideshow, Slide } from '@lumio/shared';

export interface SlideEngineState {
  currentSlideIndex: number;
  currentStep: number;
  currentSlide: Slide;
  totalSlides: number;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
}

export function useSlideEngine(slideshow: Slideshow): SlideEngineState {
  const [slideIndex, setSlideIndex] = useState(0);
  const [step, setStep] = useState(0);

  const slides = slideshow.slides;
  const currentSlide = slides[slideIndex];
  const maxSteps = currentSlide.steps.length;

  const next = useCallback(() => {
    if (step < maxSteps - 1) {
      setStep((s) => s + 1);
    } else if (slideIndex < slides.length - 1) {
      setSlideIndex((i) => i + 1);
      setStep(0);
    }
  }, [step, maxSteps, slideIndex, slides.length]);

  const prev = useCallback(() => {
    if (step > 0) {
      setStep((s) => s - 1);
    } else if (slideIndex > 0) {
      setSlideIndex((i) => i - 1);
      setStep(0);
    }
  }, [step, slideIndex]);

  const goTo = useCallback(
    (index: number) => {
      if (index >= 0 && index < slides.length) {
        setSlideIndex(index);
        setStep(0);
      }
    },
    [slides.length],
  );

  return useMemo(
    () => ({
      currentSlideIndex: slideIndex,
      currentStep: step,
      currentSlide,
      totalSlides: slides.length,
      next,
      prev,
      goTo,
    }),
    [slideIndex, step, currentSlide, slides.length, next, prev, goTo],
  );
}

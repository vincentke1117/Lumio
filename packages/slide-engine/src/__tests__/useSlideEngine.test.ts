import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSlideEngine } from '../useSlideEngine';
import type { Slideshow } from '@lumio/shared';

const mockSlideshow: Slideshow = {
  id: 'test',
  meta: {
    title: 'Test',
    subject: 'physics',
    grade: 'senior_1',
    theme: 'default',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  slides: [
    { id: 'p1', layout: 'full', elements: [], steps: [0, 1], transition: 'fade' },
    { id: 'p2', layout: 'full', elements: [], steps: [0], transition: 'fade' },
    { id: 'p3', layout: 'full', elements: [], steps: [], transition: 'none' },
  ],
  version: 1,
};

describe('useSlideEngine', () => {
  it('initializes at slide 0, step 0', () => {
    const { result } = renderHook(() => useSlideEngine(mockSlideshow));
    expect(result.current.currentSlideIndex).toBe(0);
    expect(result.current.currentStep).toBe(0);
    expect(result.current.currentSlide).toEqual(mockSlideshow.slides[0]);
  });

  it('next() advances step within a slide', () => {
    const { result } = renderHook(() => useSlideEngine(mockSlideshow));
    act(() => result.current.next());
    expect(result.current.currentSlideIndex).toBe(0);
    expect(result.current.currentStep).toBe(1);
  });

  it('next() advances to next slide after all steps', () => {
    const { result } = renderHook(() => useSlideEngine(mockSlideshow));
    act(() => result.current.next()); // step 0 -> 1
    act(() => result.current.next()); // slide 0 -> 1
    expect(result.current.currentSlideIndex).toBe(1);
    expect(result.current.currentStep).toBe(0);
  });

  it('prev() goes back to previous slide', () => {
    const { result } = renderHook(() => useSlideEngine(mockSlideshow));
    act(() => result.current.next());
    act(() => result.current.next()); // now on slide 1
    act(() => result.current.prev());
    expect(result.current.currentSlideIndex).toBe(0);
  });

  it('goTo() jumps to a specific slide', () => {
    const { result } = renderHook(() => useSlideEngine(mockSlideshow));
    act(() => result.current.goTo(2));
    expect(result.current.currentSlideIndex).toBe(2);
    expect(result.current.currentStep).toBe(0);
  });

  it('does not go past last slide', () => {
    const { result } = renderHook(() => useSlideEngine(mockSlideshow));
    act(() => result.current.goTo(2));
    act(() => result.current.next());
    expect(result.current.currentSlideIndex).toBe(2);
  });

  it('does not go before first slide', () => {
    const { result } = renderHook(() => useSlideEngine(mockSlideshow));
    act(() => result.current.prev());
    expect(result.current.currentSlideIndex).toBe(0);
  });

  it('totalSlides returns correct count', () => {
    const { result } = renderHook(() => useSlideEngine(mockSlideshow));
    expect(result.current.totalSlides).toBe(3);
  });
});

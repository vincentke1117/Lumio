'use client';

import { create } from 'zustand';
import { temporal } from 'zundo';
import { produce } from 'immer';
import {
  isSceneDeckDocument,
  type PresentationDocument,
  type Scene,
  type Slide,
  type SlideElement,
  type Slideshow,
} from '@lumio/shared';
import { toEditorSlideshow, toPersistedDocument } from '@/lib/runtime/document';

type EditorState = {
  slideshow: Slideshow | null;
  sourceDocument: PresentationDocument | null;
  persistedRowId: string | null;
  currentSlideIndex: number;
  selectedElementId: string | null;
  isDirty: boolean;

  // Actions
  setPresentationDocument: (document: PresentationDocument, persistedRowId?: string) => void;
  setSlideshow: (s: Slideshow, persistedRowId?: string) => void;
  setCurrentSlide: (index: number) => void;
  setSelectedElement: (id: string | null) => void;

  // Slide actions
  addSlide: (slide: Slide) => void;
  removeSlide: (id: string) => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;
  updateSlideSettings: (id: string, settings: Partial<Omit<Slide, 'id' | 'elements'>>) => void;
  updateCurrentScene: (updater: (scene: Scene) => Scene) => void;

  // Element actions
  addElement: (slideId: string, element: SlideElement) => void;
  removeElement: (slideId: string, elementId: string) => void;
  updateElement: (slideId: string, elementId: string, updates: Partial<SlideElement>) => void;
  moveElementLayer: (slideId: string, elementId: string, direction: 'up' | 'down') => void;

  // Persistence
  getPersistedDocument: () => PresentationDocument | null;
  markClean: () => void;
};

export const useEditorStore = create<EditorState>()(
  temporal(
    (set, get) => ({
      slideshow: null,
      sourceDocument: null,
      persistedRowId: null,
      currentSlideIndex: 0,
      selectedElementId: null,
      isDirty: false,

      setPresentationDocument: (sourceDocument, persistedRowId) => {
        const slideshow = toEditorSlideshow(sourceDocument);
        set({
          sourceDocument,
          slideshow,
          persistedRowId: persistedRowId ?? slideshow.id,
          currentSlideIndex: 0,
          selectedElementId: null,
          isDirty: false,
        });
      },
      setSlideshow: (slideshow, persistedRowId) =>
        set({
          slideshow,
          sourceDocument: slideshow,
          persistedRowId: persistedRowId ?? slideshow.id,
          isDirty: false,
        }),
      setCurrentSlide: (currentSlideIndex) => set({ currentSlideIndex, selectedElementId: null }),
      setSelectedElement: (selectedElementId) => set({ selectedElementId }),

      addSlide: (slide) =>
        set(
          produce((draft: EditorState) => {
            draft.slideshow?.slides.push(slide);
            draft.isDirty = true;
          })
        ),

      removeSlide: (id) =>
        set(
          produce((draft: EditorState) => {
            if (!draft.slideshow) return;
            draft.slideshow.slides = draft.slideshow.slides.filter((s) => s.id !== id);
            if (draft.currentSlideIndex >= draft.slideshow.slides.length) {
              draft.currentSlideIndex = Math.max(0, draft.slideshow.slides.length - 1);
            }
            draft.isDirty = true;
          })
        ),

      reorderSlides: (fromIndex, toIndex) =>
        set(
          produce((draft: EditorState) => {
            if (!draft.slideshow) return;
            const [slide] = draft.slideshow.slides.splice(fromIndex, 1);
            draft.slideshow.slides.splice(toIndex, 0, slide);
            draft.currentSlideIndex = toIndex;
            draft.isDirty = true;
          })
        ),

      updateSlideSettings: (id, settings) =>
        set(
          produce((draft: EditorState) => {
            const slide = draft.slideshow?.slides.find((s) => s.id === id);
            if (slide) {
              Object.assign(slide, settings);
              draft.isDirty = true;
            }
          })
        ),

      updateCurrentScene: (updater) =>
        set(
          produce((draft: EditorState) => {
            if (!draft.sourceDocument || !isSceneDeckDocument(draft.sourceDocument)) {
              return;
            }

            const currentScene = draft.sourceDocument.scenes[draft.currentSlideIndex];
            if (!currentScene) {
              return;
            }

            draft.sourceDocument.scenes[draft.currentSlideIndex] = updater(currentScene);
            draft.slideshow = toEditorSlideshow(draft.sourceDocument);

            if (draft.currentSlideIndex >= draft.slideshow.slides.length) {
              draft.currentSlideIndex = Math.max(0, draft.slideshow.slides.length - 1);
            }

            const selectedId = draft.selectedElementId;
            if (selectedId) {
              const currentSlide = draft.slideshow.slides[draft.currentSlideIndex];
              const exists = currentSlide?.elements.some((element) => element.id === selectedId);
              if (!exists) {
                draft.selectedElementId = null;
              }
            }

            draft.isDirty = true;
          }),
        ),

      addElement: (slideId, element) =>
        set(
          produce((draft: EditorState) => {
            const slide = draft.slideshow?.slides.find((s) => s.id === slideId);
            slide?.elements.push(element);
            draft.isDirty = true;
          })
        ),

      removeElement: (slideId, elementId) =>
        set(
          produce((draft: EditorState) => {
            const slide = draft.slideshow?.slides.find((s) => s.id === slideId);
            if (slide) {
              slide.elements = slide.elements.filter((e) => e.id !== elementId);
              draft.isDirty = true;
            }
          })
        ),

      updateElement: (slideId, elementId, updates) =>
        set(
          produce((draft: EditorState) => {
            const slide = draft.slideshow?.slides.find((s) => s.id === slideId);
            const element = slide?.elements.find((e) => e.id === elementId);
            if (element) {
              Object.assign(element, updates);
              draft.isDirty = true;
            }
          })
        ),

      moveElementLayer: (slideId, elementId, direction) =>
        set(
          produce((draft: EditorState) => {
            const slide = draft.slideshow?.slides.find((s) => s.id === slideId);
            if (!slide) return;

            const index = slide.elements.findIndex((element) => element.id === elementId);
            if (index < 0) return;

            const target = direction === 'up' ? index + 1 : index - 1;
            if (target < 0 || target >= slide.elements.length) return;

            const [element] = slide.elements.splice(index, 1);
            slide.elements.splice(target, 0, element);
            draft.isDirty = true;
          })
        ),

      getPersistedDocument: () => {
        const slideshow = get().slideshow;
        const sourceDocument = get().sourceDocument;
        if (!slideshow) {
          return null;
        }
        return toPersistedDocument(slideshow, sourceDocument);
      },

      markClean: () => set({ isDirty: false }),
    }),
    { limit: 50 }
  )
);

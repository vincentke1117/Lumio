'use client';

import { useEffect, useRef } from 'react';
import { useEditorStore } from '@/stores/slideshowStore';
import { slideshowsApi } from '@/lib/api';
import { SlideList } from './SlideList';
import { LayerPanel } from './LayerPanel';
import { RevealPreview } from './RevealPreview';
import { PropertyPanel } from './PropertyPanel';
import { SpeakerNotes } from './SpeakerNotes';
import { Button } from '@/components/ui/button';
import { Save, Play, ArrowLeft, Undo2, Redo2 } from 'lucide-react';
import Link from 'next/link';
import { useStore } from 'zustand';

export function EditorLayout() {
  const { slideshow, isDirty, markClean, currentSlideIndex, setCurrentSlide, getPersistedDocument } = useEditorStore();
  const { undo, redo, pastStates, futureStates } = useStore(useEditorStore.temporal);
  const autoSaveTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!slideshow) return;

    autoSaveTimer.current = setInterval(async () => {
      if (isDirty) {
        const persisted = getPersistedDocument();
        if (!persisted) {
          return;
        }
        await slideshowsApi.update(slideshow.id, persisted);
        markClean();
      }
    }, 30_000);

    return () => {
      if (autoSaveTimer.current) clearInterval(autoSaveTimer.current);
    };
  }, [slideshow, isDirty, markClean, getPersistedDocument]);

  const handleSave = async () => {
    if (!slideshow) return;
    const persisted = getPersistedDocument();
    if (!persisted) {
      return;
    }
    await slideshowsApi.update(slideshow.id, persisted);
    markClean();
  };

  if (!slideshow) {
    return <div className="flex-1 flex items-center justify-center text-muted-foreground">加载中...</div>;
  }

  const previewDocument = getPersistedDocument();

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Top bar */}
      <header className="h-12 bg-white border-b flex items-center gap-2 px-4 shrink-0">
        <Link href="/dashboard" className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="w-px h-5 bg-border mx-1" />
        <span className="text-sm font-medium flex-1 truncate">{slideshow.meta.title}</span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => undo()}
            disabled={pastStates.length === 0}
            title="撤销"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => redo()}
            disabled={futureStates.length === 0}
            title="重做"
          >
            <Redo2 className="h-4 w-4" />
          </Button>
        </div>
        <div className="w-px h-5 bg-border mx-1" />
        <Button variant="ghost" size="sm" onClick={handleSave} disabled={!isDirty}>
          <Save className="h-4 w-4 mr-1" />
          {isDirty ? '保存' : '已保存'}
        </Button>
        <Button asChild size="sm">
          <Link href={`/present/${slideshow.id}`} target="_blank">
            <Play className="h-4 w-4 mr-1" />
            演示
          </Link>
        </Button>
      </header>

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Slide list */}
        <div className="w-72 shrink-0 bg-white border-r overflow-hidden flex flex-col">
          <div className="h-[45%] min-h-[220px] border-b overflow-y-auto">
            <SlideList />
          </div>
          <div className="h-[55%] overflow-y-auto">
            <LayerPanel />
          </div>
        </div>

        {/* Center: Canvas */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-hidden p-6">
            <RevealPreview
              slideshow={slideshow}
              document={previewDocument}
              currentSlideIndex={currentSlideIndex}
              onSlideClick={setCurrentSlide}
            />
          </div>
          {/* Speaker notes */}
          <div className="h-32 border-t bg-white shrink-0">
            <SpeakerNotes />
          </div>
        </div>

        {/* Right: Property panel */}
        <div className="w-64 shrink-0 bg-white border-l overflow-y-auto">
          <PropertyPanel />
        </div>
      </div>
    </div>
  );
}

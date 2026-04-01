'use client';

import { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '@/stores/slideshowStore';
import { slideshowsApi } from '@/lib/api';
import { SlideList } from './SlideList';
import { LayerPanel } from './LayerPanel';
import { RevealPreview } from './RevealPreview';
import { PropertyPanel } from './PropertyPanel';
import { SceneRuntimePanel } from './SceneRuntimePanel';
import { SpeakerNotes } from './SpeakerNotes';
import { Button } from '@/components/ui/button';
import { Save, Play, ArrowLeft, Undo2, Redo2, Download } from 'lucide-react';
import Link from 'next/link';
import { useStore } from 'zustand';
import { exportPresentationDocument } from '@/lib/exporter';
import { downloadExport } from '@/lib/exporter/downloader';

export function EditorLayout() {
  const { slideshow, persistedRowId, isDirty, markClean, currentSlideIndex, setCurrentSlide, getPersistedDocument } =
    useEditorStore();
  const { undo, redo, pastStates, futureStates } = useStore(useEditorStore.temporal);
  const autoSaveTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [saveError, setSaveError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!slideshow) return;

    autoSaveTimer.current = setInterval(async () => {
      if (!isDirty) {
        return;
      }

      try {
        const persisted = getPersistedDocument();
        if (!persisted) return;
        const targetId = persistedRowId ?? slideshow.id;

        await slideshowsApi.update(targetId, persisted);
        markClean();
        setSaveError((current) => (current ? '' : current));
      } catch {
        setSaveError('自动保存失败，请检查后端连接后重试。');
      }
    }, 30_000);

    return () => {
      if (autoSaveTimer.current) clearInterval(autoSaveTimer.current);
    };
  }, [slideshow, persistedRowId, isDirty, markClean, getPersistedDocument]);

  const handleSave = async () => {
    if (!slideshow) return;
    const persisted = getPersistedDocument();
    if (!persisted) {
      return;
    }
    try {
      const targetId = persistedRowId ?? slideshow.id;
      await slideshowsApi.update(targetId, persisted);
      markClean();
      setSaveError('');
    } catch {
      setSaveError('保存失败，请稍后重试。');
    }
  };

  const handleExport = async () => {
    const persisted = getPersistedDocument();
    if (!persisted) {
      return;
    }

    setExporting(true);
    try {
      const result = await exportPresentationDocument(persisted, {
        format: 'html',
        includeAnimations: true,
        offlineMode: 'cdn',
      });
      downloadExport(result);
      setExportMessage(`已导出：${result.filename}`);
    } catch {
      setExportMessage('导出失败，请稍后重试。');
    } finally {
      setExporting(false);
      setTimeout(() => {
        setExportMessage('');
      }, 4000);
    }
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
        <Button variant="outline" size="sm" onClick={handleExport} disabled={exporting}>
          <Download className="h-4 w-4 mr-1" />
          {exporting ? '导出中...' : '导出 HTML'}
        </Button>
        <Button asChild size="sm">
          <Link href={`/present/${persistedRowId ?? slideshow.id}`} target="_blank">
            <Play className="h-4 w-4 mr-1" />
            演示
          </Link>
        </Button>
      </header>
      {saveError ? (
        <div className="border-b bg-amber-50 px-4 py-2 text-xs text-amber-700">
          {saveError}
        </div>
      ) : null}
      {exportMessage ? (
        <div className="border-b bg-sky-50 px-4 py-2 text-xs text-sky-700">
          {exportMessage}
        </div>
      ) : null}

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

        {/* Right: Property + scene runtime panel */}
        <div className="w-80 shrink-0 bg-white border-l flex flex-col">
          <div className="h-[45%] border-b overflow-y-auto">
            <div className="border-b bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">元素属性</div>
            <PropertyPanel />
          </div>
          <div className="h-[55%] overflow-y-auto">
            <div className="border-b bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">教学编排</div>
            <SceneRuntimePanel />
          </div>
        </div>
      </div>
    </div>
  );
}

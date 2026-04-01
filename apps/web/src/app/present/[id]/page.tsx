'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  isLegacySlideshowDocument,
  isSceneDeckDocument,
  type PresentationDocument,
} from '@lumio/shared';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, MonitorSmartphone, Play, RotateCcw, Square } from 'lucide-react';
import { slideshowsApi } from '@/lib/api';
import { extractPresentationDocument } from '@/lib/runtime/document';
import { PresentationView } from '@/components/presentation/PresentationView';

function getTotalSlides(document: PresentationDocument): number {
  if (isSceneDeckDocument(document)) {
    return document.scenes.length;
  }
  return document.slides.length;
}

function getSlideTitle(document: PresentationDocument, index: number): string {
  if (isSceneDeckDocument(document)) {
    const scene = document.scenes[index];
    if (!scene) {
      return `第 ${index + 1} 页`;
    }
    const titleBlock = scene.blocks.find((block) => block.type === 'title');
    if (titleBlock && titleBlock.type === 'title') {
      return titleBlock.content;
    }
    const paragraphBlock = scene.blocks.find((block) => block.type === 'paragraph');
    if (paragraphBlock && paragraphBlock.type === 'paragraph') {
      return paragraphBlock.content.slice(0, 80);
    }
    return `Scene ${index + 1}`;
  }

  const slide = document.slides[index];
  if (!slide) {
    return `第 ${index + 1} 页`;
  }
  const heading = slide.elements.find((element) => element.type === 'heading');
  if (heading && heading.type === 'heading') {
    return heading.content;
  }
  const text = slide.elements.find((element) => element.type === 'text');
  if (text && text.type === 'text') {
    return text.content.slice(0, 80);
  }
  return `第 ${index + 1} 页`;
}

function getSlideNotes(document: PresentationDocument, index: number): string {
  if (isSceneDeckDocument(document)) {
    const scene = document.scenes[index];
    if (!scene?.notes || scene.notes.length === 0) {
      return '';
    }
    return scene.notes.map((note) => note.content).join('\n');
  }
  if (isLegacySlideshowDocument(document)) {
    return document.slides[index]?.speakerNotes ?? '';
  }
  return '';
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const remain = (seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${remain}`;
}

export default function PresentPage({ params }: { params: { id: string } }) {
  const searchParams = useSearchParams();
  const presenterMode = searchParams.get('presenter') === '1';

  const [document, setDocument] = useState<PresentationDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [running, setRunning] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  const baseUrl = `/present/${params.id}`;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    (async () => {
      try {
        const data = await slideshowsApi.get(params.id);
        if (!active) {
          return;
        }
        setDocument(extractPresentationDocument(data));
      } catch {
        if (!active) {
          return;
        }
        setDocument(null);
        setError('课件不存在或无访问权限，请返回课件列表重试。');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [params.id]);

  useEffect(() => {
    if (!presenterMode || !running) {
      return;
    }
    const timer = setInterval(() => {
      setElapsed((value) => value + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [presenterMode, running]);

  const totalSlides = document ? getTotalSlides(document) : 0;
  const currentTitle = useMemo(() => {
    if (!document) {
      return '';
    }
    return getSlideTitle(document, currentSlideIndex);
  }, [document, currentSlideIndex]);

  const nextTitle = useMemo(() => {
    if (!document) {
      return '';
    }
    if (currentSlideIndex + 1 >= totalSlides) {
      return '已是最后一页';
    }
    return getSlideTitle(document, currentSlideIndex + 1);
  }, [document, currentSlideIndex, totalSlides]);

  const notes = useMemo(() => {
    if (!document) {
      return '';
    }
    return getSlideNotes(document, currentSlideIndex);
  }, [document, currentSlideIndex]);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  if (!document) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black px-6">
        <div className="max-w-md space-y-4 text-center">
          <p className="text-sm text-red-300">{error || '课件加载失败，请稍后重试。'}</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-900"
          >
            返回我的课件
          </Link>
        </div>
      </div>
    );
  }

  if (!presenterMode) {
    return (
      <div className="fixed inset-0 bg-black">
        <a
          href={`${baseUrl}?presenter=1`}
          target="_blank"
          rel="noreferrer"
          className="absolute right-4 top-4 z-50 flex items-center gap-2 rounded-md bg-black/70 px-3 py-2 text-xs text-white hover:bg-black/85"
        >
          <MonitorSmartphone className="h-3.5 w-3.5" />
          演讲者视图
        </a>
        <PresentationView document={document} onSlideChange={setCurrentSlideIndex} />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 grid grid-cols-[1fr_360px] bg-slate-950 text-slate-100">
      <div className="relative overflow-hidden border-r border-slate-800">
        <PresentationView document={document} onSlideChange={setCurrentSlideIndex} />
      </div>

      <aside className="h-full space-y-4 overflow-y-auto bg-slate-900 p-4">
        <div className="space-y-1">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">当前页</div>
          <div className="text-xl font-semibold">
            {currentSlideIndex + 1} / {totalSlides}
          </div>
          <div className="text-sm leading-5 text-slate-300">{currentTitle}</div>
        </div>

        <div className="space-y-1">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">下一页</div>
          <div className="text-sm leading-5 text-slate-200">{nextTitle}</div>
        </div>

        <div className="space-y-2">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">计时器</div>
          <div className="font-mono text-3xl">{formatTime(elapsed)}</div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
              onClick={() => setRunning((value) => !value)}
            >
              {running ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {running ? '暂停' : '继续'}
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
              onClick={() => setElapsed(0)}
            >
              <RotateCcw className="h-3 w-3" />
              重置
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">备注</div>
          <div className="min-h-24 whitespace-pre-wrap rounded border border-slate-700 bg-slate-800/60 p-3 text-sm">
            {notes.trim() || '当前页没有备注'}
          </div>
        </div>

        <div className="pt-2">
          <a
            href={baseUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded bg-blue-600 px-3 py-1.5 text-xs hover:bg-blue-500"
          >
            打开观众视图
          </a>
        </div>
      </aside>
    </div>
  );
}


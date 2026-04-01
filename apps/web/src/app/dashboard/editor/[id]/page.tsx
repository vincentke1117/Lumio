'use client';

import { useEffect, useState } from 'react';
import { useEditorStore } from '@/stores/slideshowStore';
import { slideshowsApi } from '@/lib/api';
import { EditorLayout } from '@/components/editor/EditorLayout';
import { extractPresentationDocument } from '@/lib/runtime/document';

export default function EditorPage({ params }: { params: { id: string } }) {
  const { setPresentationDocument } = useEditorStore();
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadError('');

    (async () => {
      try {
        const row = await slideshowsApi.get(params.id);
        if (!active) {
          return;
        }
        const document = extractPresentationDocument(row);
        const rowId = typeof row?.id === 'string' ? row.id : params.id;
        setPresentationDocument(document, rowId);
      } catch {
        if (active) {
          setLoadError('课件加载失败，请返回课件列表后重试。');
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [params.id, setPresentationDocument]);

  if (loadError) {
    return <div className="flex-1 flex items-center justify-center text-sm text-red-600">{loadError}</div>;
  }

  return <EditorLayout />;
}

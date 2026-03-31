'use client';

import { useEffect } from 'react';
import { useEditorStore } from '@/stores/slideshowStore';
import { slideshowsApi } from '@/lib/api';
import { EditorLayout } from '@/components/editor/EditorLayout';
import { extractPresentationDocument } from '@/lib/runtime/document';

export default function EditorPage({ params }: { params: { id: string } }) {
  const { setPresentationDocument } = useEditorStore();

  useEffect(() => {
    slideshowsApi.get(params.id).then((row) => {
      const document = extractPresentationDocument(row);
      setPresentationDocument(document);
    });
  }, [params.id, setPresentationDocument]);

  return <EditorLayout />;
}

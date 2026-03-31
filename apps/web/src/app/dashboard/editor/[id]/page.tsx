'use client';

import { useEffect } from 'react';
import { useEditorStore } from '@/stores/slideshowStore';
import { slideshowsApi } from '@/lib/api';
import { EditorLayout } from '@/components/editor/EditorLayout';
import { extractPresentationDocument, toEditorSlideshow } from '@/lib/runtime/document';

export default function EditorPage({ params }: { params: { id: string } }) {
  const { setSlideshow } = useEditorStore();

  useEffect(() => {
    slideshowsApi.get(params.id).then((row) => {
      const document = extractPresentationDocument(row);
      setSlideshow(toEditorSlideshow(document));
    });
  }, [params.id, setSlideshow]);

  return <EditorLayout />;
}

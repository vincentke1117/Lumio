'use client';

import { useEffect } from 'react';
import { useEditorStore } from '@/stores/slideshowStore';
import { slideshowsApi } from '@/lib/api';
import { EditorLayout } from '@/components/editor/EditorLayout';
import type { Slideshow } from '@lumio/shared';

export default function EditorPage({ params }: { params: { id: string } }) {
  const { setSlideshow } = useEditorStore();

  useEffect(() => {
    slideshowsApi.get(params.id).then((row) => {
      const doc = (row.data ?? row) as unknown as Slideshow;
      setSlideshow(doc);
    });
  }, [params.id, setSlideshow]);

  return <EditorLayout />;
}

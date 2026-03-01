'use client';

import { useEffect } from 'react';
import { useEditorStore } from '@/stores/slideshowStore';
import { useAuthStore } from '@/stores/authStore';
import { slideshowsApi } from '@/lib/api';
import { EditorLayout } from '@/components/editor/EditorLayout';
import type { SlideshowDocument } from '@lumio/shared';

export default function EditorPage({ params }: { params: { id: string } }) {
  const { setSlideshow } = useEditorStore();
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (!token) return;
    slideshowsApi.get(params.id, token).then((data) => {
      setSlideshow(data as unknown as SlideshowDocument);
    });
  }, [params.id, token, setSlideshow]);

  return <EditorLayout />;
}

'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { slideshowsApi } from '@/lib/api';
import { PresentationView } from '@/components/PresentationView';
import { useRouter } from 'next/navigation';
import type { SlideshowDocument } from '@lumio/shared';
import { Loader2 } from 'lucide-react';

export default function PresentPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const [slideshow, setSlideshow] = useState<SlideshowDocument | null>(null);

  useEffect(() => {
    if (!token) return;
    slideshowsApi.get(params.id, token).then((data) => {
      setSlideshow(data as unknown as SlideshowDocument);
    });
  }, [params.id, token]);

  if (!slideshow) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-white animate-spin" />
      </div>
    );
  }

  return (
    <PresentationView
      slideshow={slideshow}
      onExit={() => router.back()}
    />
  );
}

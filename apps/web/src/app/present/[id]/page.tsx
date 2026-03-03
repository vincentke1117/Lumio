'use client';

import { useEffect, useState } from 'react';
import { slideshowsApi } from '@/lib/api';
import { PresentationView } from '@/components/presentation/PresentationView';
import { useRouter } from 'next/navigation';
import type { Slideshow } from '@lumio/shared';
import { Loader2 } from 'lucide-react';

export default function PresentPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [slideshow, setSlideshow] = useState<Slideshow | null>(null);

  useEffect(() => {
    slideshowsApi.get(params.id).then((data) => {
      setSlideshow(data as unknown as Slideshow);
    });
  }, [params.id]);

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
    />
  );
}

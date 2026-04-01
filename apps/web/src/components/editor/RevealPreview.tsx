// apps/web/src/components/editor/RevealPreview.tsx
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PresentationDocument, Slideshow } from '@lumio/shared';
import { PresentationView } from '@/components/presentation/PresentationView';
import type { Api as RevealApi } from 'reveal.js';
import { Loader2 } from 'lucide-react';

interface RevealPreviewProps {
  slideshow: Slideshow | null;
  document?: PresentationDocument | null;
  currentSlideIndex: number;
  onSlideClick?: (index: number) => void;
}

export function RevealPreview({
  slideshow,
  document,
  currentSlideIndex,
  onSlideClick,
}: RevealPreviewProps) {
  const deckRef = useRef<RevealApi | null>(null);
  const [isReady, setIsReady] = useState(false);

  const handleReady = useCallback((deck: RevealApi) => {
    deckRef.current = deck;
    setIsReady(true);
  }, []);

  const handleSlideChange = useCallback(
    (index: number) => {
      onSlideClick?.(index);
    },
    [onSlideClick]
  );

  // Sync currentSlideIndex from editor to reveal.js
  useEffect(() => {
    if (!deckRef.current || !isReady) return;

    const currentIndex = deckRef.current.getIndices()?.h ?? 0;
    if (currentIndex !== currentSlideIndex) {
      deckRef.current.slide(currentSlideIndex);
    }
  }, [currentSlideIndex, isReady]);

  if (!slideshow) {
    return (
      <div className="h-full w-full bg-gray-900 rounded-lg flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-white animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-gray-900 rounded-lg overflow-hidden" role="region">
      <PresentationView
        document={document ?? undefined}
        slideshow={document ? undefined : slideshow}
        embedded
        onReady={handleReady}
        onSlideChange={handleSlideChange}
      />
    </div>
  );
}

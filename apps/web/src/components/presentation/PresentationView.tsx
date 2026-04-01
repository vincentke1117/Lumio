// apps/web/src/components/presentation/PresentationView.tsx
'use client';

import { useCallback, useMemo } from 'react';
import type { Api as RevealApi } from 'reveal.js';
import {
  isLegacySlideshowDocument,
  isSceneDeckDocument,
  type PresentationDocument,
  type Slideshow,
} from '@lumio/shared';
import { convertToRevealMarkup } from '@/lib/reveal-converter';
import { RevealWrapper } from './RevealWrapper';
import { AnimationPortals } from './AnimationPortals';
import { presentationRevealConfig, embeddedRevealConfig } from '@/lib/reveal-config';
import { SceneDeckView } from './runtime';

interface PresentationViewProps {
  slideshow?: Slideshow;
  document?: PresentationDocument;
  embedded?: boolean;
  onSlideChange?: (index: number) => void;
  onReady?: (deck: RevealApi) => void;
}

export function PresentationView({
  slideshow,
  document,
  embedded = false,
  onSlideChange,
  onReady,
}: PresentationViewProps) {
  const resolvedDocument = document ?? slideshow;
  if (!resolvedDocument) {
    return null;
  }

  if (isSceneDeckDocument(resolvedDocument)) {
    return (
      <SceneDeckView
        document={resolvedDocument}
        embedded={embedded}
        onSlideChange={onSlideChange}
        onReady={onReady}
      />
    );
  }

  const legacy = isLegacySlideshowDocument(resolvedDocument) ? resolvedDocument : (resolvedDocument as Slideshow);
  const config = embedded ? embeddedRevealConfig : presentationRevealConfig;
  const handleLegacySlideChange = useCallback(
    (indices: { indexh: number; indexv: number }) => {
      onSlideChange?.(indices.indexh);
    },
    [onSlideChange],
  );

  const slidesMarkup = useMemo(() => convertToRevealMarkup(legacy), [legacy]);

  return (
    <>
      <RevealWrapper
        className="h-full"
        config={config}
        onReady={onReady}
        onSlideChange={handleLegacySlideChange}
      >
        <div dangerouslySetInnerHTML={{ __html: slidesMarkup }} />
      </RevealWrapper>
      <AnimationPortals refreshToken={slidesMarkup} />
    </>
  );
}

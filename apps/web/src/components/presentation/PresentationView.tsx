// apps/web/src/components/presentation/PresentationView.tsx
'use client';

import { useMemo } from 'react';
import type { Slideshow } from '@lumio/shared';
import { convertToRevealMarkup } from '@/lib/reveal-converter';
import { RevealWrapper } from './RevealWrapper';
import { AnimationPortals } from './AnimationPortals';
import { presentationRevealConfig, embeddedRevealConfig } from '@/lib/reveal-config';

interface PresentationViewProps {
  slideshow: Slideshow;
  embedded?: boolean;
  onSlideChange?: (index: number) => void;
}

export function PresentationView({
  slideshow,
  embedded = false,
  onSlideChange,
}: PresentationViewProps) {
  const config = embedded ? embeddedRevealConfig : presentationRevealConfig;

  const slidesMarkup = useMemo(
    () => convertToRevealMarkup(slideshow),
    [slideshow]
  );

  return (
    <>
      <RevealWrapper
        config={config}
        onSlideChange={(e) => onSlideChange?.(e.indexh)}
      >
        <div dangerouslySetInnerHTML={{ __html: slidesMarkup }} />
      </RevealWrapper>
      <AnimationPortals />
    </>
  );
}

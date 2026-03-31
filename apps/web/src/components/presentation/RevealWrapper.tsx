// apps/web/src/components/presentation/RevealWrapper.tsx
'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import Reveal from 'reveal.js';
import type { Options as RevealConfig } from 'reveal.js';
import { defaultRevealConfig } from '@/lib/reveal-config';
import { cn } from '@/lib/utils';

// Import reveal.js styles
import 'reveal.js/dist/reveal.css';
import 'reveal.js/dist/theme/black.css';

type RevealApi = InstanceType<typeof Reveal>;

interface RevealWrapperProps {
  children: ReactNode;
  config?: Partial<RevealConfig>;
  className?: string;
  onReady?: (deck: RevealApi) => void;
  onSlideChange?: (index: { indexh: number; indexv: number }) => void;
}

export function RevealWrapper({
  children,
  config,
  className,
  onReady,
  onSlideChange,
}: RevealWrapperProps) {
  const deckRef = useRef<RevealApi | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const deck = new Reveal(containerRef.current, {
      ...defaultRevealConfig,
      ...config,
    });

    deck.initialize().then(() => {
      deckRef.current = deck;
      onReady?.(deck);

      if (onSlideChange) {
        deck.on('slidechanged', (event: unknown) => {
          const slideEvent = event as { indexh: number; indexv: number };
          onSlideChange({
            indexh: slideEvent.indexh,
            indexv: slideEvent.indexv,
          });
        });
      }
    });

    return () => {
      deck.destroy?.();
      deckRef.current = null;
    };
  }, [config, onReady, onSlideChange]);

  return (
    <div className={cn('reveal h-full w-full', className)} ref={containerRef} role="region" aria-label="Slideshow">
      <div className="slides">{children}</div>
    </div>
  );
}

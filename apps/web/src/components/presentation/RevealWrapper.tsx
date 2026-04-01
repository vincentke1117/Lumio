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
  const onReadyRef = useRef(onReady);
  const onSlideChangeRef = useRef(onSlideChange);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    onSlideChangeRef.current = onSlideChange;
  }, [onSlideChange]);

  useEffect(() => {
    if (!containerRef.current) return;

    const deck = new Reveal(containerRef.current, {
      ...defaultRevealConfig,
      ...config,
    });

    let resizeObserver: ResizeObserver | null = null;
    const layoutDeck = () => {
      if (!deckRef.current) return;
      deckRef.current.layout();
    };

    deck.initialize().then(() => {
      deckRef.current = deck;
      onReadyRef.current?.(deck);

      deck.on('slidechanged', (event: unknown) => {
        const slideEvent = event as { indexh: number; indexv: number };
        onSlideChangeRef.current?.({
          indexh: slideEvent.indexh,
          indexv: slideEvent.indexv,
        });
      });

      window.addEventListener('resize', layoutDeck);
      if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
        resizeObserver = new ResizeObserver(() => {
          layoutDeck();
        });
        resizeObserver.observe(containerRef.current);
      }

      // Force an initial layout pass in embedded mode after mount.
      layoutDeck();
    });

    return () => {
      window.removeEventListener('resize', layoutDeck);
      resizeObserver?.disconnect();
      deck.destroy?.();
      deckRef.current = null;
    };
  }, [config]);

  return (
    <div className={cn('reveal h-full w-full', className)} ref={containerRef} role="region" aria-label="Slideshow">
      <div className="slides">{children}</div>
    </div>
  );
}

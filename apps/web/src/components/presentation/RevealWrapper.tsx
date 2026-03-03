// apps/web/src/components/presentation/RevealWrapper.tsx
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Reveal, { type Config as RevealConfig } from 'reveal.js';
import { defaultRevealConfig } from '@/lib/reveal-config';

// Import reveal.js styles
import 'reveal.js/dist/reveal.css';
import 'reveal.js/dist/theme/black.css';

interface RevealWrapperProps {
  children: ReactNode;
  config?: Partial<RevealConfig>;
  onReady?: (deck: Reveal) => void;
  onSlideChange?: (index: { indexh: number; indexv: number }) => void;
}

export function RevealWrapper({
  children,
  config,
  onReady,
  onSlideChange,
}: RevealWrapperProps) {
  const deckRef = useRef<Reveal | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const deck = new Reveal(containerRef.current, {
      ...defaultRevealConfig,
      ...config,
    });

    deck.initialize().then(() => {
      deckRef.current = deck;
      setIsReady(true);
      onReady?.(deck);

      if (onSlideChange) {
        deck.on('slidechanged', (event) => {
          onSlideChange({
            indexh: event.indexh,
            indexv: event.indexv,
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
    <div className="reveal" ref={containerRef} role="region" aria-label="Slideshow">
      <div className="slides">{children}</div>
    </div>
  );
}

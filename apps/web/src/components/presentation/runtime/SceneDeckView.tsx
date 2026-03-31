'use client';

import { useCallback, useState } from 'react';
import type { Api as RevealApi } from 'reveal.js';
import type { SceneDeck } from '@lumio/shared';
import { embeddedRevealConfig, presentationRevealConfig } from '@/lib/reveal-config';
import { cn } from '@/lib/utils';
import { RevealWrapper } from '../RevealWrapper';
import { SceneInteractions } from './SceneInteractions';

interface SceneDeckViewProps {
  document: SceneDeck;
  embedded?: boolean;
  onSlideChange?: (index: number) => void;
  onReady?: (deck: RevealApi) => void;
}

export function SceneDeckView({ document, embedded = false, onSlideChange, onReady }: SceneDeckViewProps) {
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

  const handleSlideChange = useCallback(
    (indices: { indexh: number; indexv: number }) => {
      setActiveSceneIndex(indices.indexh);
      onSlideChange?.(indices.indexh);
    },
    [onSlideChange],
  );

  return (
    <div className={cn('h-full w-full bg-black text-white', !embedded && 'min-h-[100dvh]')}>
      <RevealWrapper
        className="h-full"
        config={embedded ? embeddedRevealConfig : presentationRevealConfig}
        onReady={onReady}
        onSlideChange={handleSlideChange}
      >
        {document.scenes.map((scene, index) => (
          <section key={scene.id} data-transition={scene.transition ?? 'fade'}>
            <div
              className={cn(
                'mx-auto h-[100dvh] w-full max-w-[1280px] px-6 py-6',
                embedded && 'h-full max-w-none p-4',
              )}
            >
              <SceneInteractions scene={scene} active={index === activeSceneIndex} />
            </div>
          </section>
        ))}
      </RevealWrapper>
    </div>
  );
}


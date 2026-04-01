// apps/web/src/components/presentation/AnimationPortals.tsx
'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { defaultRegistry } from '@lumio/animations';

interface AnimationContainer {
  id: string;
  component: string;
  params: Record<string, unknown>;
  container: HTMLElement;
}

interface AnimationPortalsProps {
  refreshToken?: string;
}

function collectAnimationContainers(): AnimationContainer[] {
  const placeholders = document.querySelectorAll('[data-animation-id]');

  return Array.from(placeholders).map((el) => ({
    id: el.getAttribute('data-animation-id') || '',
    component: el.getAttribute('data-component') || '',
    params: safeParseJson(el.getAttribute('data-params') || '{}'),
    container: el as HTMLElement,
  }));
}

export function AnimationPortals({ refreshToken }: AnimationPortalsProps) {
  const [containers, setContainers] = useState<AnimationContainer[]>([]);

  useEffect(() => {
    let raf = 0;
    const syncContainers = () => {
      setContainers(collectAnimationContainers());
    };

    const scheduleSync = () => {
      if (raf) {
        cancelAnimationFrame(raf);
      }
      raf = requestAnimationFrame(syncContainers);
    };

    syncContainers();
    scheduleSync();

    const root = document.querySelector('.reveal .slides');
    const observer = new MutationObserver(() => {
      scheduleSync();
    });

    if (root) {
      observer.observe(root, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-animation-id', 'data-component', 'data-params'],
      });
    }

    window.addEventListener('resize', scheduleSync);

    return () => {
      window.removeEventListener('resize', scheduleSync);
      observer.disconnect();
      if (raf) {
        cancelAnimationFrame(raf);
      }
    };
  }, [refreshToken]);

  return (
    <>
      {containers.map(({ id, component, params, container }) => {
        const AnimationComponent = defaultRegistry.resolve(component);

        if (!AnimationComponent) {
          console.warn(`Animation component "${component}" not found in registry`);
          return null;
        }

        return createPortal(
          <AnimationComponent key={id} params={params} />,
          container,
          id
        );
      })}
    </>
  );
}

function safeParseJson(str: string): Record<string, unknown> {
  try {
    const decoded = decodeURIComponent(str);
    return JSON.parse(decoded);
  } catch {
    try {
      return JSON.parse(str);
    } catch {
      return {};
    }
  }
}

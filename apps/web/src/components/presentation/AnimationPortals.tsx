// apps/web/src/components/presentation/AnimationPortals.tsx
'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { defaultRegistry } from '@lumio/animations';
import type { AnimationComponentMeta } from '@lumio/animations';

interface AnimationContainer {
  id: string;
  component: string;
  params: Record<string, unknown>;
  container: HTMLElement;
}

export function AnimationPortals() {
  const [containers, setContainers] = useState<AnimationContainer[]>([]);

  useEffect(() => {
    const placeholders = document.querySelectorAll('[data-animation-id]');

    const newContainers = Array.from(placeholders).map((el) => ({
      id: el.getAttribute('data-animation-id') || '',
      component: el.getAttribute('data-component') || '',
      params: safeParseJson(el.getAttribute('data-params') || '{}'),
      container: el as HTMLElement,
    }));

    setContainers(newContainers);
  }, []);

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
    return JSON.parse(str);
  } catch {
    return {};
  }
}

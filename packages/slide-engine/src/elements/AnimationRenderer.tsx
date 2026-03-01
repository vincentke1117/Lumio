import { Suspense, type ComponentType } from 'react';
import type { AnimationElement } from '@lumio/shared';

interface AnimationRendererProps {
  element: AnimationElement;
  resolver?: (name: string) => ComponentType<{ params: Record<string, unknown> }> | null;
}

export function AnimationRenderer({ element, resolver }: AnimationRendererProps) {
  const { component: name, params } = element;

  const Component = resolver?.(name);
  if (!Component) {
    return (
      <div
        style={{
          border: '2px dashed #ccc',
          padding: 24,
          textAlign: 'center',
          borderRadius: 8,
          color: '#999',
        }}
      >
        Animation: {name}
      </div>
    );
  }

  return (
    <Suspense fallback={<div>Loading {name}...</div>}>
      <Component params={params} />
    </Suspense>
  );
}

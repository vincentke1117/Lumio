import type { SlideElement } from '@lumio/shared';
import type { ComponentType } from 'react';
import { HeadingRenderer } from './HeadingRenderer';
import { TextRenderer } from './TextRenderer';
import { ImageRenderer } from './ImageRenderer';
import { AnimationRenderer } from './AnimationRenderer';
import { FormulaRenderer } from './FormulaRenderer';
import { CodeRenderer } from './CodeRenderer';

interface ElementRendererProps {
  element: SlideElement;
  animationResolver?: (name: string) => ComponentType<{ params: Record<string, unknown> }> | null;
}

export function ElementRenderer({ element, animationResolver }: ElementRendererProps) {
  switch (element.type) {
    case 'heading':
      return <HeadingRenderer element={element} />;
    case 'text':
      return <TextRenderer element={element} />;
    case 'image':
      return <ImageRenderer element={element} />;
    case 'animation':
      return <AnimationRenderer element={element} resolver={animationResolver} />;
    case 'formula':
      return <FormulaRenderer element={element} />;
    case 'code':
      return <CodeRenderer element={element} />;
  }
}

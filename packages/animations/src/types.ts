import type { ComponentType } from 'react';
import type { Subject, Renderer } from '@lumio/shared';

export interface AnimationComponentMeta {
  name: string;
  subject: Subject;
  renderer: Renderer;
  keywords: string[];
  description: string;
}

export interface AnimationRegistryEntry extends AnimationComponentMeta {
  component: ComponentType<{ params: Record<string, unknown> }>;
}

export interface AnimationCatalogEntry extends AnimationComponentMeta {}

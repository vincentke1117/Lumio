import { z } from 'zod';
import { SlideshowSchema, type Slideshow } from './slideshow.js';
import { SceneDeckSchema, type SceneDeck } from './scene.js';

export const PresentationDocumentSchema = z.union([SlideshowSchema, SceneDeckSchema]);

export type PresentationDocument = z.infer<typeof PresentationDocumentSchema>;

export function isSceneDeckDocument(document: PresentationDocument): document is SceneDeck {
  return 'scenes' in document;
}

export function isLegacySlideshowDocument(document: PresentationDocument): document is Slideshow {
  return 'slides' in document;
}

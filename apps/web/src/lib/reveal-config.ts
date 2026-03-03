// apps/web/src/lib/reveal-config.ts
import type { Options as RevealConfig } from 'reveal.js';

export const defaultRevealConfig: RevealConfig = {
  embedded: false,
  hash: true,
  respondToHashChanges: true,
  keyboard: true,
  overview: true,
  progress: true,
  slideNumber: 'c/t',
  center: true,
  transition: 'slide',
  transitionSpeed: 'default',
  backgroundTransition: 'fade',
  controls: true,
  controlsTutorial: false,
  controlsLayout: 'bottom-right',
  controlsBackArrows: 'visible',
  help: true,
  plugins: [],
};

export const embeddedRevealConfig: RevealConfig = {
  ...defaultRevealConfig,
  embedded: true,
  controls: false,
  progress: false,
  slideNumber: false,
};

export const presentationRevealConfig: RevealConfig = {
  ...defaultRevealConfig,
  embedded: false,
  controls: true,
  progress: true,
  slideNumber: true,
};

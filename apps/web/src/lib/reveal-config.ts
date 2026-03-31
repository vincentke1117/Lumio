// apps/web/src/lib/reveal-config.ts
import type { Options as RevealConfig } from 'reveal.js';

export const defaultRevealConfig: RevealConfig = {
  embedded: false,
  hash: true,
  respondToHashChanges: true,
  width: 1280,
  height: 720,
  margin: 0.04,
  minScale: 0.2,
  maxScale: 2.2,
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
  hash: false,
  keyboard: false,
  controls: false,
  progress: false,
  slideNumber: false,
  margin: 0.02,
};

export const presentationRevealConfig: RevealConfig = {
  ...defaultRevealConfig,
  embedded: false,
  controls: true,
  progress: true,
  slideNumber: true,
};

export { SUBJECTS, type Subject } from './subjects.js';
export { GRADES, type Grade } from './grades.js';

export const LAYOUTS = ['full', 'split-left', 'split-right', 'two-column', 'title'] as const;
export type Layout = (typeof LAYOUTS)[number];

export const TRANSITIONS = ['slide-left', 'slide-right', 'fade', 'zoom', 'none'] as const;
export type Transition = (typeof TRANSITIONS)[number];

export const RENDERERS = ['r3f', 'canvas2d', 'gsap', 'svg'] as const;
export type Renderer = (typeof RENDERERS)[number];

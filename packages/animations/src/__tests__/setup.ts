import { vi } from 'vitest';

// Mock @react-three/fiber — jsdom 没有 WebGL，Canvas 替换为 div
vi.mock('@react-three/fiber', () => ({
  Canvas: () => {
    const React = require('react');
    // Do not render R3F scene graph nodes in jsdom to avoid noisy unknown-tag warnings.
    return React.createElement('div', { 'data-testid': 'r3f-canvas' });
  },
  useFrame: (_cb: unknown) => undefined,
  useThree: () => ({ size: { width: 400, height: 300 }, camera: {}, gl: {} }),
  extend: vi.fn(),
}));

vi.mock('@react-three/drei', () => ({
  OrbitControls: () => null,
  Line: () => null,
  Html: ({ children }: { children: React.ReactNode }) => {
    const React = require('react');
    return React.createElement('div', null, children);
  },
}));

const canvasContextStub = {
  clearRect: vi.fn(),
  fillRect: vi.fn(),
  strokeRect: vi.fn(),
  beginPath: vi.fn(),
  closePath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  arc: vi.fn(),
  stroke: vi.fn(),
  fill: vi.fn(),
  fillText: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  translate: vi.fn(),
  rotate: vi.fn(),
  scale: vi.fn(),
  setLineDash: vi.fn(),
  measureText: vi.fn(() => ({ width: 0 })),
  createLinearGradient: vi.fn(() => ({
    addColorStop: vi.fn(),
  })),
  createRadialGradient: vi.fn(() => ({
    addColorStop: vi.fn(),
  })),
};

vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
  () => canvasContextStub as unknown as CanvasRenderingContext2D,
);

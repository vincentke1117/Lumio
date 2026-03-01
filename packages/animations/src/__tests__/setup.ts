import { vi } from 'vitest';

// Mock @react-three/fiber — jsdom 没有 WebGL，Canvas 替换为 div
vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'r3f-canvas' }, children);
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

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ElementRenderer } from '../elements/ElementRenderer';
import type { SlideElement } from '@lumio/shared';

describe('ElementRenderer', () => {
  it('renders a heading element', () => {
    const element: SlideElement = {
      id: 'h1',
      type: 'heading',
      content: 'Newton Second Law',
      style: { fontSize: 48 },
    };
    render(<ElementRenderer element={element} />);
    expect(screen.getByText('Newton Second Law')).toBeDefined();
  });

  it('renders a text element', () => {
    const element: SlideElement = {
      id: 't1',
      type: 'text',
      content: 'Force equals mass times acceleration.',
      style: {},
    };
    render(<ElementRenderer element={element} />);
    expect(screen.getByText('Force equals mass times acceleration.')).toBeDefined();
  });

  it('renders an image element', () => {
    const element: SlideElement = {
      id: 'i1',
      type: 'image',
      src: '/test.png',
      alt: 'Test image',
      style: {},
    };
    render(<ElementRenderer element={element} />);
    expect(screen.getByAltText('Test image')).toBeDefined();
  });

  it('renders animation placeholder when no resolver provided', () => {
    const element: SlideElement = {
      id: 'a1',
      type: 'animation',
      component: 'ForceVector',
      renderer: 'r3f',
      params: { mass: 2 },
      interactive: true,
    };
    render(<ElementRenderer element={element} />);
    expect(screen.getByText(/ForceVector/)).toBeDefined();
  });

  it('renders formula element', () => {
    const element: SlideElement = {
      id: 'f1',
      type: 'formula',
      latex: 'F = ma',
      displayMode: true,
    };
    render(<ElementRenderer element={element} />);
    expect(screen.getByText('F = ma')).toBeDefined();
  });

  it('renders code element', () => {
    const element: SlideElement = {
      id: 'c1',
      type: 'code',
      code: 'const x = 1;',
      language: 'javascript',
    };
    render(<ElementRenderer element={element} />);
    expect(screen.getByText('const x = 1;')).toBeDefined();
  });
});

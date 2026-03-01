import { vi } from 'vitest';

vi.mock('framer-motion', () => ({
  motion: {
    // 透传 children，忽略动画 props，保留 data-* 等 HTML 属性
    div: ({ children, initial: _i, animate: _a, exit: _e, transition: _t, ...props }: any) => {
      const React = require('react');
      return React.createElement('div', props, children);
    },
  },
  // AnimatePresence 直接渲染 children，不等动画完成
  AnimatePresence: ({ children }: any) => children,
}));

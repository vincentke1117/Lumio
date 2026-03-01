import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

const variants: Record<string, { initial: object; animate: object; exit: object }> = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  'slide-left': {
    initial: { x: '100%', opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: '-100%', opacity: 0 },
  },
  'slide-right': {
    initial: { x: '-100%', opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: '100%', opacity: 0 },
  },
  zoom: {
    initial: { scale: 0.8, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 1.2, opacity: 0 },
  },
  none: {
    initial: {},
    animate: {},
    exit: {},
  },
};

interface SlideTransitionProps {
  slideId: string;
  transition: string;
  children: ReactNode;
}

export function SlideTransition({ slideId, transition, children }: SlideTransitionProps) {
  const v = variants[transition] ?? variants['fade'];

  return (
    <motion.div
      key={slideId}
      data-slide-id={slideId}
      initial={v.initial}
      animate={v.animate}
      exit={v.exit}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
    >
      {children}
    </motion.div>
  );
}

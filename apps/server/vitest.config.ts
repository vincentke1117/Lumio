import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@lumio/shared': resolve(__dirname, '../../packages/shared/src/index.ts'),
      '@lumio/animations': resolve(__dirname, '../../packages/animations/src/index.ts'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./src/__tests__/setup.ts'],
  },
});

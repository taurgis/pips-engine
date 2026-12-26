/** The gallery page. The engine itself is not built: a game takes src/ as it is. */
import { defineConfig } from 'vite';

export default defineConfig({
  root: 'gallery',
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: ['es2021', 'safari15'],
    sourcemap: true,
    chunkSizeWarningLimit: 1000,
  },
});

/** The gallery page and the test page for devices. The engine itself is not built: a game takes src/ as it is. */
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const page = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: 'gallery',
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: ['es2021', 'safari15'],
    sourcemap: true,
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      input: { gallery: page('./gallery/index.html'), device: page('./gallery/device/index.html') },
    },
  },
});

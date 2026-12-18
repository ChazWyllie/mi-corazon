import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative asset paths so the build works under any sub-path
  // (GitHub Pages serves this repo at /mi-corazon/).
  base: './',
  plugins: [react()],
  build: {
    // The 3D garden chunk (three.js) is about 950 kB raw, 250 kB gzipped,
    // and only loads on #paseo.
    chunkSizeWarningLimit: 1100,
  },
});

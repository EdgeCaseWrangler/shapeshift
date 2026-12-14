import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // './' makes every asset path relative, so the built folder works from any
  // address: a private Claude page, GitHub Pages, or a plain folder.
  base: './',
  build: {
    // heic-to carries the whole HEIC decoder (about 3 MB). That size is
    // expected, so we raise the warning limit instead of hiding a real problem.
    chunkSizeWarningLimit: 3500,
    rollupOptions: {
      output: {
        // heic-to is LGPL. Keeping it in its own file means anyone can swap in
        // a different build of it without touching Shapeshift's code, which is
        // what the LGPL asks for. It also keeps the main app file small.
        manualChunks(id) {
          if (id.includes('node_modules/heic-to')) return 'heic-to';
          return undefined;
        },
      },
    },
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite settings: React support and Tailwind CSS.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Settings for the tests (Vitest).
  test: {
    environment: 'jsdom', // a pretend browser, so components can be shown in tests
    globals: true, // describe, it and expect work without importing them (like Jest)
    setupFiles: './src/test/setup.js',
  },
});

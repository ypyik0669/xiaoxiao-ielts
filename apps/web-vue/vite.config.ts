import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// Vite configuration for the IELTS BandBoost web application.
// This config enables Vue Single‑File Components, TypeScript support
// and aliases.  Adjust the base path when deploying under a sub‑folder.
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  server: {
    port: 5173,
    open: false
  }
});

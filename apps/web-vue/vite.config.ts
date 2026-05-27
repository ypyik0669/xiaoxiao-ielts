import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@ielts/scoring': fileURLToPath(new URL('../../packages/ielts-scoring/src/index.ts', import.meta.url))
    }
  },
  server: {
    port: 5175,
    open: false
  },
  test: {
    exclude: ['node_modules/**', 'dist/**', 'e2e/**']
  }
});

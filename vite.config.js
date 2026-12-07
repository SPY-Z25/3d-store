import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Manual chunk splitting for three / R3F / Rapier is removed on purpose.
// Splitting those packages into separate chunks can create circular chunk
// imports, which produce a blank page in production builds.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
  },
  build: {
    chunkSizeWarningLimit: 1500,
    target: 'es2020',
  },
});

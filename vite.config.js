// File: 02-versi-react-src/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    // Pustaka besar (xlsx, jspdf) dipisah agar mudah di-cache browser.
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          supabase: ['@supabase/supabase-js'],
          dokumen: ['jspdf', 'xlsx']
        }
      }
    },
    chunkSizeWarningLimit: 1200
  }
});

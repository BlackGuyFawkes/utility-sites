import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          // Heavy libs kept out of the initial/route chunks.
          pdf: ['pdfjs-dist'],
          charts: ['recharts'],
          // React runtime shared across all routes → cache-friendly vendor chunk.
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});

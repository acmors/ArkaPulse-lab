import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/arkapulse/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/arkapulse/api/v1': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/arkapulse/, ''),
      },
      '/arkapulse/market': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/arkapulse/, ''),
      },
    },
  },
});

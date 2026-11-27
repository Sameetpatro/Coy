import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/feed': 'http://localhost:5050',
      '/swipe': 'http://localhost:5050',
      '/matches': 'http://localhost:5050',
    },
  },
});

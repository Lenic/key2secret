import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 1234,
    proxy: {
      '/api': {
        target: 'http://18.162.41.57:9999',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => {
          console.log('before path', path);
          const trimmedPath = path.replace(/^\/api/, '');
          console.log('after path', trimmedPath);
          return trimmedPath;
        },
      },
    },
  },
});

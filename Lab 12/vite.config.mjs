import { defineConfig } from 'vite';

export default defineConfig({
  root: 'frontend',
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:' + (process.env.PORT || 3000),
    },
  },
});

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET: target = 'http://127.0.0.1:3001' } =
    loadEnv(mode, process.cwd(), 'API_PROXY_TARGET');
  const proxy = { '/api': { target } };

  return {
    plugins: [react()],
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 4173, strictPort: true, proxy },
  };
});

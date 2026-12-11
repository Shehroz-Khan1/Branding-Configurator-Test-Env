import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Where the Theme Configurator API actually lives. The app itself talks to a same-origin
  // "/api", which this proxies here.
  const target = env.VITE_API_TARGET || 'http://127.0.0.1:5152';

  return {
    plugins: [react()],
    server: {
      port: 5180,
      strictPort: false,
      // A browser refuses cross-origin fetches the API does not explicitly allow, and the branding
      // provider fetches rather than links for the theme document. Proxying keeps everything
      // same-origin, which is how a real product is wired in dev anyway — and it means testing
      // this app never requires relaxing CORS on a shared API.
      proxy: {
        '/api': { target, changeOrigin: true, secure: false },
      },
    },
    // The three packages are `file:` deps, so Vite would otherwise pre-bundle a stale copy and
    // ignore a rebuild. Excluding them means `npm run build:packages` in the Configurator repo
    // shows up here on the next reload, which is the point of a test harness.
    optimizeDeps: {
      exclude: ['@logicielservices/branding', '@logicielservices/navbar', '@logicielservices/login'],
    },
  };
});

import { defineConfig } from 'vite';

export default defineConfig({
  // Le site est servi à la racine du domaine (Vercel) : préchargement des polices en chemins absolus.
  base: '/',
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
  },
  server: {
    host: '127.0.0.1',
    port: 5178,
  },
});

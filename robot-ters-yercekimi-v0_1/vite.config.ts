import { defineConfig } from 'vite';

export default defineConfig({
  // Göreli yollar: hem statik hosting'de hem de Capacitor içinde çalışır.
  base: './',
  server: { host: true, port: 5173 },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1600, // Phaser tek başına ~1.2 MB
  },
});

import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

export default defineConfig({
  // Göreli yollar: hem statik hosting'de hem de Capacitor içinde çalışır.
  base: './',
  // Ayarlar ekranında gösterilen sürüm (src/config/app.ts)
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  server: { host: true, port: 5173 },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1600, // Phaser tek başına ~1.2 MB
  },
});

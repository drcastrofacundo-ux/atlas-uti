import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { aliasMotor, resolverDesdeMotor } from './aliasMotor';

const WEB = path.dirname(fileURLToPath(import.meta.url));

const atlas = JSON.parse(fs.readFileSync(path.join(WEB, 'src/data/generated/atlas.json'), 'utf8'));

export default defineConfig({
  plugins: [
    react(),
    resolverDesdeMotor(WEB),
    { name: 'titulo-atlas', transformIndexHtml: (html) => html.replace('%ATLAS_TITULO%', atlas.nombre) },
  ],
  base: './',
  resolve: {
    // Los atlas viven fuera de motor/web: el motor y React salen siempre de acá.
    alias: aliasMotor(WEB),
    dedupe: ['react', 'react-dom'],
  },
  build: { chunkSizeWarningLimit: 700, outDir: process.env.ATLAS_OUT_DIR || 'dist', emptyOutDir: true },
});

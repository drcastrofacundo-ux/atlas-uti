import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';

const atlas = JSON.parse(fs.readFileSync('src/data/generated/atlas.json', 'utf8'));

export default defineConfig({
  plugins: [
    react(),
    { name: 'titulo-atlas', transformIndexHtml: (html) => html.replace('%ATLAS_TITULO%', atlas.nombre) },
  ],
  base: './',
  build: { outDir: process.env.ATLAS_OUT_DIR || 'dist', emptyOutDir: true },
});

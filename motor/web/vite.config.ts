import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = path.dirname(fileURLToPath(import.meta.url));

const atlas = JSON.parse(fs.readFileSync(path.join(WEB, 'src/data/generated/atlas.json'), 'utf8'));

export default defineConfig({
  plugins: [
    react(),
    { name: 'titulo-atlas', transformIndexHtml: (html) => html.replace('%ATLAS_TITULO%', atlas.nombre) },
  ],
  base: './',
  resolve: {
    // Los atlas viven fuera de motor/web: que react salga siempre de acá.
    alias: {
      'react/jsx-runtime': path.join(WEB, 'node_modules/react/jsx-runtime'),
      'react/jsx-dev-runtime': path.join(WEB, 'node_modules/react/jsx-dev-runtime'),
      'react-dom': path.join(WEB, 'node_modules/react-dom'),
      react: path.join(WEB, 'node_modules/react'),
    },
    dedupe: ['react', 'react-dom'],
  },
  build: { outDir: process.env.ATLAS_OUT_DIR || 'dist', emptyOutDir: true },
});

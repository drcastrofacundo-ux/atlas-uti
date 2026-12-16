import { defineConfig } from 'vitest/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { aliasMotor, resolverDesdeMotor } from './aliasMotor';

const WEB = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [resolverDesdeMotor(WEB)],
  resolve: { alias: aliasMotor(WEB), dedupe: ['react', 'react-dom'] },
  // Los .tsx de atlas/ no tienen tsconfig cerca: JSX automático explícito.
  esbuild: { jsx: 'automatic' },
  test: { include: ['scripts/**/*.test.mjs', 'src/**/*.test.{ts,tsx}'] },
});

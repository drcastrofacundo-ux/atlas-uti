import path from 'node:path';
import type { Plugin } from 'vite';

/**
 * Los atlas viven fuera de motor/web (REPO/atlas/<id>) y no tienen node_modules.
 * `@motor/...` apunta al código del motor, y React sale siempre de motor/web
 * (una sola copia de React, si no los hooks se rompen).
 */
export function aliasMotor(web: string): Record<string, string> {
  const nm = (p: string) => path.join(web, 'node_modules', p);
  return {
    '@motor': path.join(web, 'src'),
    'react/jsx-runtime': nm('react/jsx-runtime'),
    'react/jsx-dev-runtime': nm('react/jsx-dev-runtime'),
    'react-dom': nm('react-dom'),
    react: nm('react'),
  };
}

const ES_PAQUETE = /^(?:@[\w.-]+\/)?[\w.-]+(?:\/.*)?$/;
const normal = (p: string) => path.resolve(p).toLowerCase();

/**
 * Cualquier otro paquete (lucide-react, marked, katex...) importado desde un archivo
 * fuera de motor/web se resuelve como si lo importara motor/web/src/main.tsx.
 */
export function resolverDesdeMotor(web: string): Plugin {
  const raiz = normal(web) + path.sep;
  const importador = path.join(web, 'src', 'main.tsx');
  return {
    name: 'atlas-uti:resolver-desde-motor',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (!importer || importer.startsWith('\0') || source.startsWith('.') || source.startsWith('/') || !ES_PAQUETE.test(source)) return null;
      if (normal(importer.split('?')[0]).startsWith(raiz)) return null;
      return this.resolve(source, importador, { ...options, skipSelf: true });
    },
  };
}

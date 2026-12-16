import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { aliasMotor } from '../../aliasMotor';

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

describe('aliasMotor', () => {
  const alias = aliasMotor(WEB);

  it('@motor apunta a src del motor', () => {
    expect(alias['@motor']).toBe(path.join(WEB, 'src'));
  });

  it('cada alias apunta a algo que existe', () => {
    for (const [clave, destino] of Object.entries(alias)) {
      expect(fs.existsSync(destino) || fs.existsSync(`${destino}.js`), clave).toBe(true);
    }
  });
});

describe('código fuera de motor/web', () => {
  it('importa lucide-react, marked, katex y @motor como si estuviera adentro', async () => {
    const m = await import('../../../pruebas-resolucion/fuera');
    expect(m.Activity).toBeDefined();
    expect(typeof m.marked.parse).toBe('function');
    expect(typeof m.katex.renderToString).toBe('function');
    expect(m.esVisualSpec({ tipo: 'ecg' })).toBe(true);
    expect(m.esVisualSpec({ ritmo: 'fa' })).toBe(false);
  });

  it('un import relativo se resuelve contra el importador, no contra motor/web/src', async () => {
    const m = await import('../../../pruebas-resolucion/fuera');
    expect(m.nombreOtro).toBe('App-de-pruebas-resolucion');
  });
});

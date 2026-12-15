import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { armarDatosAtlas, textoBindings } from './datosAtlas.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(AQUI, '__fixtures__', 'atlas-prueba');

describe('armarDatosAtlas', () => {
  const datos = armarDatosAtlas(DIR);

  it('solo publica los módulos publicados, entrenamiento al final', () => {
    expect(datos.modulos.map((m) => m.id)).toEqual(['X01', 'X02']);
  });

  it('el atlas de prueba valida sin errores', () => {
    expect(datos.errores).toEqual([]);
    expect(datos.avisos).toEqual(['X01: 2 cita(s) pendiente(s) de verificar']);
  });

  it('sin evidencia viva ni auditoría usa estructuras vacías', () => {
    expect(datos.evidencia.entradas).toEqual([]);
    expect(datos.evidencia.total_entradas).toBe(0);
    expect(datos.auditoria).toEqual([]);
  });

  it('la config pública no lleva pubmed ni gmail', () => {
    expect(datos.atlasPublico.id).toBe('prueba');
    expect(datos.atlasPublico.pubmed).toBeUndefined();
  });
});

describe('textoBindings', () => {
  it('reexporta glosario y simuladores con ruta relativa y barras normales', () => {
    const out = path.join(AQUI, '..', '..', 'src', 'data', 'generated');
    const txt = textoBindings(DIR, out);
    expect(txt).toContain("export { GLOSARIO } from '../../../scripts/lib/__fixtures__/atlas-prueba/glosario';");
    expect(txt).toContain("export { simuladores } from '../../../scripts/lib/__fixtures__/atlas-prueba/simuladores/index';");
  });
});

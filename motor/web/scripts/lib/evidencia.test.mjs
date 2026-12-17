import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { armarEvidencia, parsearEntrada } from './evidencia.mjs';
import { armarDatosAtlas } from './datosAtlas.mjs';
import { assertNoLocalPaths } from './parseModulo.mjs';

const CONFIG = { modulos: { A03: {}, A04: {}, A05: {} } };

const entrada = (o = {}) => {
  const f = { pmid: '"12345678"', doi: '"10.1000/abc"', fecha: '2026-12-17', modulos: '[A03, A04]', sp: 'false', am: 'true', ...o };
  return `---
pmid: ${f.pmid}
doi: ${f.doi}
fecha: ${f.fecha}
modulos: ${f.modulos}
senal_practica: ${f.sp}
alerta_metodologica: ${f.am}
---
# Un título corto

**Cita:** Autor A, Autor B. *Título original.* Revista. 2026;1:2. PMID: 12345678.

## Pregunta y diseño
ECA multicéntrico.
## Población
Adultos en UTI.
## Resultado clave
Sin diferencia.
## Limitaciones
Abierto.
## Impacto en la UTI
Poco cambio.
## No sobreinterpretar
No extrapolar.
`;
};

let dir;
const escribir = (nombre, texto) => {
  fs.mkdirSync(path.join(dir, 'evidencia', 'entradas'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'evidencia', 'entradas', nombre), texto);
};

beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ev-')); });
afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

describe('parsearEntrada', () => {
  it('mapea el frontmatter y las secciones al formato de la vista', () => {
    const { entrada: e, errores } = parsearEntrada(entrada(), '12345678-demo.md', CONFIG);
    expect(errores).toEqual([]);
    expect(e).toMatchObject({
      id: 'pmid-12345678', titulo: 'Un título corto', pmid: '12345678', doi: '10.1000/abc',
      tipo_pregunta: 'ECA multicéntrico.', poblacion: 'Adultos en UTI.', resultado_clave: 'Sin diferencia.',
      limitaciones: 'Abierto.', impacto_uti: 'Poco cambio.', no_sobreinterpretar: 'No extrapolar.',
      senal_practica: false, es_alerta_metodologica: true, modulos: ['A03', 'A04'],
      fecha_radar: '2026-12-17', fechas_radar: ['2026-12-17'],
    });
    expect(e.cita).toContain('Autor A');
    expect(e.cita).not.toContain('**Cita:**');
  });

  it.each([
    ['PMID de 9 dígitos', { pmid: '"123456789"' }, /PMID/],
    ['PMID no numérico', { pmid: '"abc"' }, /PMID/],
    ['módulo inexistente', { modulos: '[A03, Z99]' }, /Z99/],
  ])('rechaza %s', (_n, o, re) => {
    expect(parsearEntrada(entrada(o), 'x.md', CONFIG).errores.join(' ')).toMatch(re);
  });

  it('rechaza una sección vacía', () => {
    const t = entrada().replace('Adultos en UTI.', '');
    expect(parsearEntrada(t, 'x.md', CONFIG).errores.join(' ')).toMatch(/Población/);
  });
});

describe('parsearEntrada: robustez', () => {
  const p = (t, f = 'x.md') => parsearEntrada(t, f, CONFIG);
  it('acepta CRLF', () => expect(p(entrada().replace(/\n/g, '\r\n')).errores).toEqual([]));
  it('acepta BOM', () => expect(p('\uFEFF' + entrada()).errores).toEqual([]));
  it('acepta --- de cierre con espacios', () =>
    expect(p(entrada().replace('\n---\n#', '\n---  \n#')).errores).toEqual([]));
  it('acepta PMID sin comillas', () =>
    expect(p(entrada({ pmid: '12345678' })).entrada.pmid).toBe('12345678'));
  it('rechaza fecha de calendario inexistente', () =>
    expect(p(entrada({ fecha: '2026-13-45' })).errores.join(' ')).toMatch(/fecha/));
  it('rechaza 30 de febrero', () =>
    expect(p(entrada({ fecha: '2026-02-30' })).errores.join(' ')).toMatch(/fecha/));
  it('rechaza módulos vacíos', () =>
    expect(p(entrada({ modulos: '[]' })).errores.join(' ')).toMatch(/módulos/));
  it('rechaza clave desconocida', () =>
    expect(p(entrada().replace('alerta_metodologica', 'alerta_metodolgica')).errores.join(' ')).toMatch(/alerta_metodolgica/));
  it('rechaza booleano no booleano', () =>
    expect(p(entrada({ sp: 'si' })).errores.join(' ')).toMatch(/senal_practica/));
  it('exige que el prefijo del archivo coincida con el PMID', () =>
    expect(p(entrada(), '99999999-x.md').errores.join(' ')).toMatch(/prefijo/));
  it('rechaza sección repetida', () =>
    expect(p(entrada() + '## Población\nOtra.\n').errores.join(' ')).toMatch(/repetida/));
  it('rechaza falta de título', () =>
    expect(p(entrada().replace('# Un título corto', '')).errores.join(' ')).toMatch(/título/));
  it('rechaza falta de cita', () =>
    expect(p(entrada().replace(/\*\*Cita:\*\*.*\n/, '')).errores.join(' ')).toMatch(/cita/));
  it('une una cita en varias líneas hasta la línea en blanco', () => {
    const t = entrada().replace('*Título original.* Revista.', '*Título original.*\nRevista.');
    expect(p(t).entrada.cita).toContain('*Título original.*\nRevista.');
  });
  it('una ruta local en el texto la corta assertNoLocalPaths', () => {
    const t = entrada().replace('Sin diferencia.', 'Ver C:\\Users\\x\\a.');
    expect(() => assertNoLocalPaths('ev', p(t).entrada)).toThrow(/ruta local/);
  });
});

describe('armarEvidencia', () => {
  it('sin entradas ni json heredado devuelve null (la vista usa la estructura vacía)', () => {
    expect(armarEvidencia(dir, CONFIG).evidencia).toBeNull();
  });

  it('arma cabecera con fecha más reciente, rango y conteo por módulo', () => {
    escribir('12345678-a.md', entrada());
    escribir('22222222-b.md', entrada({ pmid: '"22222222"', fecha: '2026-12-20', modulos: '[A04, A05]' }));
    const { evidencia: ev, errores } = armarEvidencia(dir, CONFIG);
    expect(errores).toEqual([]);
    expect(ev.total_entradas).toBe(2);
    expect(ev.ultima_actualizacion).toBe('2026-12-20');
    expect(ev.rango_fechas).toEqual({ desde: '2026-12-17', hasta: '2026-12-20' });
    expect(ev.conteo_por_modulo).toEqual({ A03: 1, A04: 2, A05: 1 });
    expect(ev.radars_procesados).toBe(0);
    expect(ev.omitidas_solo_cardiologia).toBe(0);
    expect(ev.chequeo_pubmed).toBeNull();
    expect(ev.entradas[0].fecha_radar).toBe('2026-12-20');
  });

  it('PMID repetido es error', () => {
    escribir('12345678-a.md', entrada());
    escribir('12345678-b.md', entrada());
    expect(armarEvidencia(dir, CONFIG).errores.join(' ')).toMatch(/repetido/);
  });

  it('usa el JSON heredado si no hay entradas', () => {
    fs.mkdirSync(path.join(dir, 'evidencia'));
    fs.writeFileSync(path.join(dir, 'evidencia', 'evidencia-viva.json'), JSON.stringify({ total_entradas: 7, entradas: [] }));
    expect(armarEvidencia(dir, CONFIG).evidencia.total_entradas).toBe(7);
  });

  it('las entradas tienen prioridad sobre el JSON heredado', () => {
    fs.mkdirSync(path.join(dir, 'evidencia'));
    fs.writeFileSync(path.join(dir, 'evidencia', 'evidencia-viva.json'), JSON.stringify({ total_entradas: 7, entradas: [] }));
    escribir('12345678-a.md', entrada());
    expect(armarEvidencia(dir, CONFIG).evidencia.total_entradas).toBe(1);
  });
});

describe('integración con armarDatosAtlas', () => {
  it('los errores de una entrada llegan a datos.errores', () => {
    const copia = path.join(dir, 'atlas');
    fs.cpSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '__fixtures__', 'atlas-prueba'), copia, { recursive: true });
    fs.mkdirSync(path.join(copia, 'evidencia', 'entradas'), { recursive: true });
    fs.writeFileSync(path.join(copia, 'evidencia', 'entradas', '1-x.md'), entrada({ modulos: '[Q99]' }));
    const datos = armarDatosAtlas(copia);
    expect(datos.errores.join(' ')).toMatch(/Q99/);
  });
});

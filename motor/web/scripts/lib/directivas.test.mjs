import { describe, it, expect } from 'vitest';
import {
  RITMOS_ECG,
  TIPOS_MOTOR,
  segmentarMarkdown,
  erroresDeSpec,
  validarDirectivas,
  quitarVisuales,
} from './directivas.mjs';

const bloque = (json) => ['```visual', json, '```'].join('\n');

describe('segmentarMarkdown', () => {
  it('sin bloques devuelve un solo tramo de texto', () => {
    expect(segmentarMarkdown('Hola\n\nmundo')).toEqual([{ tipo: 'md', texto: 'Hola\n\nmundo' }]);
  });

  it('parte el texto alrededor de un bloque visual y guarda la línea de apertura', () => {
    const md = ['Antes', '', bloque('{ "tipo": "ecg", "ritmo": "fa" }'), '', 'Después'].join('\n');
    expect(segmentarMarkdown(md)).toEqual([
      { tipo: 'md', texto: 'Antes\n' },
      { tipo: 'visual', linea: 3, spec: { tipo: 'ecg', ritmo: 'fa' } },
      { tipo: 'md', texto: '\nDespués' },
    ]);
  });

  it('acepta JSON en varias líneas y saltos CRLF', () => {
    const md = 'A\r\n```visual\r\n{\r\n  "tipo": "conduccion"\r\n}\r\n```';
    expect(segmentarMarkdown(md)).toEqual([
      { tipo: 'md', texto: 'A' },
      { tipo: 'visual', linea: 2, spec: { tipo: 'conduccion' } },
    ]);
  });

  it('un ```visual dentro de otro bloque de código es texto', () => {
    const md = ['~~~md', bloque('{ "tipo": "ecg" }'), '~~~'].join('\n');
    expect(segmentarMarkdown(md)).toEqual([{ tipo: 'md', texto: md }]);
  });

  it('bloque sin cerrar, JSON inválido, no-objeto y sin tipo son errores con su línea', () => {
    expect(segmentarMarkdown('```visual\n{ "tipo": "ecg"')).toEqual([
      { tipo: 'error', linea: 1, mensaje: 'bloque visual sin cerrar (falta ```)' },
    ]);
    const [roto] = segmentarMarkdown(bloque('{ tipo: ecg }'));
    expect(roto.tipo).toBe('error');
    expect(roto.mensaje).toMatch(/^JSON inválido/);
    expect(segmentarMarkdown(bloque('[1, 2]'))[0].mensaje).toBe('el bloque visual tiene que ser un objeto JSON');
    expect(segmentarMarkdown(bloque('{ "ritmo": "fa" }'))[0].mensaje).toBe('falta "tipo" en el bloque visual');
    expect(segmentarMarkdown(bloque('{ "tipo": "ecg", "titulo": 3 }'))[0].mensaje).toBe('"titulo" tiene que ser texto');
  });
});

describe('segmentarMarkdown: vallas', () => {
  it('una valla externa de 4 acentos graves con ``` adentro no se cierra antes de tiempo', () => {
    const md = ['````md', '```', 'x', '```', '````', bloque('{ "tipo": "ecg", "ritmo": "fa" }')].join('\n');
    const segs = segmentarMarkdown(md);
    expect(segs.map((s) => s.tipo)).toEqual(['md', 'visual']);
    expect(segs[1].linea).toBe(6);
  });

  it('una valla ~~~~ que contiene ~~~ tampoco', () => {
    const md = ['~~~~', '~~~', '~~~', '~~~~', bloque('{ "tipo": "ecg", "ritmo": "fa" }')].join('\n');
    expect(segmentarMarkdown(md).map((s) => s.tipo)).toEqual(['md', 'visual']);
  });

  it('un visual real después de una valla común cerrada se reconoce', () => {
    const md = ['```js', 'a', '```', bloque('{ "tipo": "ecg", "ritmo": "fa" }')].join('\n');
    expect(segmentarMarkdown(md).map((s) => s.tipo)).toEqual(['md', 'visual']);
  });

  it('acepta 4 acentos graves como apertura visual con cierre equivalente', () => {
    const md = ['````visual', '{ "tipo": "ecg", "ritmo": "fa" }', '````'].join('\n');
    expect(segmentarMarkdown(md)).toEqual([{ tipo: 'visual', linea: 1, spec: { tipo: 'ecg', ritmo: 'fa' } }]);
  });

  it('los aperturas mal escritas son error y no se ignoran', () => {
    for (const apertura of ['```Visual', '``` visual', '```visual {"tipo":"ecg"}', '~~~visual', '```visuals']) {
      const segs = segmentarMarkdown([apertura, '{ "tipo": "ecg", "ritmo": "fa" }', '```'].join('\n'));
      expect(segs[0]).toEqual({ tipo: 'error', linea: 1, mensaje: 'bloque visual mal escrito (usá ```visual)' });
    }
  });

  it('con CRLF el número de línea de un bloque roto es el correcto', () => {
    const md = 'a\r\nb\r\n```visual\r\n{ x }\r\n```';
    const e = segmentarMarkdown(md).find((s) => s.tipo === 'error');
    expect(e.linea).toBe(3);
  });
});

describe('erroresDeSpec', () => {
  it('ecg sin ritmo', () => {
    expect(erroresDeSpec({ tipo: 'ecg' })).toEqual(['ecg: falta "ritmo"']);
  });

  it('un ecg completo y válido', () => {
    expect(
      erroresDeSpec({ tipo: 'ecg', ritmo: 'sinusal', segundos: 6, semilla: 3, animar: true, calibres: false, titulo: 'x' })
    ).toEqual([]);
  });

  it('un ecg con clave, ritmo y valores inválidos', () => {
    expect(erroresDeSpec({ tipo: 'ecg', ritmo: 'bav3', segundos: 30, semilla: 1.5, animar: 'si', color: 'rojo' })).toEqual([
      'ecg: clave desconocida "color"',
      'ecg: ritmo desconocido "bav3"',
      'ecg: "segundos" tiene que ser un número entre 2 y 12',
      'ecg: "semilla" tiene que ser un entero',
      'ecg: "animar" tiene que ser true o false',
    ]);
  });

  it('un visual del atlas vale solo si está declarado', () => {
    expect(erroresDeSpec({ tipo: 'conduccion', inicial: 'x' }, ['conduccion'])).toEqual([]);
    expect(erroresDeSpec({ tipo: 'conduccion' }, [])).toEqual(['visual desconocido "conduccion"']);
  });

  it('los ritmos y tipos del motor', () => {
    expect(RITMOS_ECG).toHaveLength(12);
    expect(RITMOS_ECG).toContain('fa-preexcitada');
    expect(RITMOS_ECG).toContain('artefacto-tv');
    expect(TIPOS_MOTOR).toEqual(['ecg']);
  });
});

describe('validarDirectivas', () => {
  it('junta los errores de segmentación y de cada bloque, con su línea', () => {
    const md = ['Texto', bloque('{ "tipo": "nada" }'), bloque('{ "tipo": "ecg", "ritmo": "fa" }'), bloque('{ x }')].join('\n');
    const errores = validarDirectivas(md, []);
    expect(errores[0]).toBe('línea 2: visual desconocido "nada"');
    expect(errores[1]).toMatch(/^línea 8: JSON inválido/);
    expect(errores).toHaveLength(2);
  });
});

describe('quitarVisuales', () => {
  it('deja solo el texto, para el buscador', () => {
    expect(quitarVisuales(['A', bloque('{ "tipo": "ecg", "ritmo": "fa" }'), 'B'].join('\n'))).toBe('A\nB');
  });
});

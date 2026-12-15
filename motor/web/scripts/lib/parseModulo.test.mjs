import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseModulo, nivelDeEtiqueta, parseReferencias, contarPreguntas } from './parseModulo.mjs';

const MODS = path.join(path.dirname(fileURLToPath(import.meta.url)), '__fixtures__', 'atlas-prueba', 'modulos');
const leer = (f) => fs.readFileSync(path.join(MODS, f), 'utf8');

describe('parseModulo', () => {
  const { modulo, control } = parseModulo(leer('X01-modulo-uno.md'), 'X01-modulo-uno.md', { entrenamientoId: 'X02' });

  it('separa las seis secciones', () => {
    expect(modulo.id).toBe('X01');
    expect(modulo.capaBaseMd).toContain('Texto base.');
    expect(modulo.capaFronteraMd).toContain('Texto profundo.');
    expect(modulo.referenciasMd).toContain('PMID: 12345678');
  });

  it('lee las tres preguntas con su nivel', () => {
    expect(modulo.mcqs.map((q) => [q.numero, q.correcta, q.nivel])).toEqual([
      [1, 'B', 'pfo'],
      [2, 'E', 'especialista'],
      [3, 'A', 'residente'],
    ]);
    expect(control.preguntasEscritas).toBe(3);
  });

  it('lee casos y flashcards', () => {
    expect(modulo.casosError).toHaveLength(1);
    expect(modulo.casosError[0].resolucion).toContain('Lo que estuvo mal');
    expect(modulo.flashcards).toEqual([{ id: 'X01-FC1', numero: 1, frente: '¿Frente?', dorso: 'Dorso.' }]);
  });

  it('cuenta citas: sin etiqueta es pendiente', () => {
    expect(modulo.citas).toEqual({ verificadas: 1, pendientes: 2 });
    expect(control.pmids).toEqual(['12345678', '23456789']);
  });

  it('el módulo de entrenamiento usa el formato integrador', () => {
    const r = parseModulo(leer('X02-entrenamiento.md'), 'X02-entrenamiento.md', { entrenamientoId: 'X02' });
    expect(r.modulo.mcqs).toHaveLength(1);
    expect(r.modulo.capaBaseMd).toContain('Introducción del centro.');
    expect(r.modulo.casoTMd).toContain('Caso integrador.');
    expect(r.modulo.citas).toEqual({ verificadas: 1, pendientes: 0 });
  });
});

describe('ayudantes', () => {
  it('nivelDeEtiqueta', () => {
    expect(nivelDeEtiqueta('PFO')).toBe('pfo');
    expect(nivelDeEtiqueta('Nivel especialista')).toBe('especialista');
    expect(nivelDeEtiqueta('X01 · Pregunta 3')).toBe('residente');
  });

  it('contarPreguntas detecta una pregunta que el parser descartaría', () => {
    const md = '### Pregunta 1\n¿Sin opciones suficientes?\n- A) uno\n- B) dos\n';
    expect(contarPreguntas(md)).toBe(1);
  });

  it('parseReferencias ignora líneas sin PMID ni DOI', () => {
    expect(parseReferencias('- Texto suelto\n- Algo. PMID 1234 [verificada]').entradas).toEqual([
      { pmid: '1234', doi: null, estado: 'verificada' },
    ]);
  });
});

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { armarDatosAtlas } from './lib/datosAtlas.mjs';
import { segmentarMarkdown } from './lib/directivas.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const DIR = path.join(REPO, 'atlas', 'arritmias');
const CRUDO = fs.readFileSync(path.join(DIR, 'modulos', 'A01-electrofisiologia-lectura-ritmo.md'), 'utf8').replace(/\r\n/g, '\n');

const visualesDe = (md) =>
  segmentarMarkdown(md)
    .filter((s) => s.tipo === 'visual')
    .map((s) => (s.spec.tipo === 'ecg' ? `ecg:${s.spec.ritmo}` : s.spec.tipo));

describe('atlas de arritmias', () => {
  const datos = armarDatosAtlas(DIR);
  const a01 = datos.modulos.find((m) => m.id === 'A01');

  it('valida sin errores ni avisos de piloto_fase2', () => {
    expect(datos.errores).toEqual([]);
    expect(datos.avisos.filter((a) => a.includes('piloto_fase2'))).toEqual([]);
  });

  it('A01 conserva preguntas, casos, flashcards y citas', () => {
    expect(a01.mcqs).toHaveLength(6);
    expect(a01.casosError).toHaveLength(2);
    expect(a01.flashcards).toHaveLength(5);
    expect(a01.citas).toEqual({ verificadas: 18, pendientes: 6 });
  });

  it('A01 conserva sus secciones y subtítulos', () => {
    for (const h of [
      '## 1. Capa Base — Lo esencial para no equivocarse',
      '### 1.1 El latido, en cuatro pasos',
      '### 1.2 Los tres mecanismos de arritmia',
      '### 1.3 La lectura en cinco preguntas',
      '### 1.4 ¿Qué es "inestable"?',
      '### 1.5 Las tres cosas que nunca se hacen',
      '## 2. Capa Profundidad R2–R3 y Frontera',
      '### 2.1 Fisiología de la reentrada: el circuito necesita tiempo',
      '### 2.2 Por qué los algoritmos de QRS ancho fallan en la práctica',
      '### 2.3 TV versus TSV aberrada en el paciente crítico',
      '### 2.4 Artefactos del monitor que imitan arritmias',
      '## 3. Mitos vs. Evidencia — Cómo NO sobreinterpretarlo',
      '## 4. Especificación del Simulador',
      '## 5. Actividades de Entrenamiento',
      '## 6. Referencias',
    ]) {
      expect(CRUDO).toContain(h);
    }
  });

  it('A01 tiene sus visuales donde enseñan, en orden', () => {
    expect(visualesDe(a01.capaBaseMd)).toEqual([
      'potencial-accion',
      'conduccion',
      'ecg:sinusal',
      'mecanismos',
      'cinco-preguntas',
      'ecg:aleteo-2-1',
      'ecg:fa',
      'ecg:tv-monomorfa',
      'ecg:fa-preexcitada',
      'ecg:artefacto-tv',
    ]);
    expect(visualesDe(a01.capaFronteraMd)).toEqual(['mecanismos', 'ecg:torsades', 'ecg:fv', 'ecg:artefacto-tv']);
  });

  it('A01 tiene sus recuadros: una perla, tres "nunca" y un "ojo"', () => {
    const texto = `${a01.capaBaseMd}\n${a01.capaFronteraMd}`;
    expect(texto.match(/^> \[!PERLA\]/gm)).toHaveLength(1);
    expect(texto.match(/^> \[!NUNCA\]/gm)).toHaveLength(3);
    expect(texto.match(/^> \[!OJO\]/gm)).toHaveLength(1);
  });

  it('A01 tiene simulador activo', () => {
    expect(a01.pilotoFase2).toBe(true);
  });
});

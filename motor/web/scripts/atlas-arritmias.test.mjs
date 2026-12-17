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

describe('auditoría de arritmias: matriz de mitos y correcciones', () => {
  const datos = armarDatosAtlas(DIR);
  const AUD = path.join(DIR, 'auditoria.md');
  const refsDe = (id) => datos.modulos.find((m) => m.id === id)?.referencias ?? [];
  const pmidsDe = (texto) => [...texto.matchAll(/PMID:?\s*(\d+)/gi)].map((m) => m[1]);

  it('existe con el frontmatter del vault y entre 5 y 10 ítems', () => {
    expect(fs.existsSync(AUD)).toBe(true);
    const raw = fs.readFileSync(AUD, 'utf8').replace(/\r\n/g, '\n');
    expect(raw).toMatch(/^---\ntags: \[[^\]]+\]\ntipo: matriz-fuentes\ncreado: \d{4}-\d{2}-\d{2}\n---\n/);
    expect(datos.auditoria.length).toBeGreaterThanOrEqual(5);
    expect(datos.auditoria.length).toBeLessThanOrEqual(10);
    expect(datos.auditoria.map((a) => a.numero)).toEqual(datos.auditoria.map((_, i) => i + 1));
  });

  it('cada ítem nombra módulos que existen en la config y están publicados', () => {
    for (const a of datos.auditoria) {
      expect(a.modulos.length, `ítem ${a.numero}`).toBeGreaterThan(0);
      for (const id of a.modulos) {
        expect(datos.config.modulos[id], `ítem ${a.numero}: ${id}`).toBeDefined();
        expect(datos.config.modulos[id].publicado, `ítem ${a.numero}: ${id} no publicado`).toBe(true);
        expect(refsDe(id).length, `ítem ${a.numero}: ${id} sin referencias publicadas`).toBeGreaterThan(0);
      }
    }
  });

  it('cada corrección cita PMID que están en la bibliografía de cada módulo nombrado', () => {
    for (const a of datos.auditoria) {
      const citados = pmidsDe(a.correccionVerificada);
      expect(citados.length, `ítem ${a.numero} sin PMID`).toBeGreaterThan(0);
      for (const id of a.modulos) {
        const enBiblio = new Set(refsDe(id).map((r) => r.pmid));
        for (const p of citados) expect(enBiblio.has(p), `ítem ${a.numero}: PMID ${p} no está en ${id}`).toBe(true);
      }
    }
  });

  it('si una corrección se apoya en una referencia pendiente, lo dice', () => {
    for (const a of datos.auditoria) {
      const pendientes = pmidsDe(a.correccionVerificada).filter((p) =>
        a.modulos.some((id) => refsDe(id).find((r) => r.pmid === p)?.estado === 'pendiente')
      );
      if (pendientes.length) expect(a.correccionVerificada, `ítem ${a.numero}`).toContain('(cita pendiente de verificar)');
      expect(a.correccionVerificada).not.toContain('[pendiente]');
    }
  });

  it('"si da TSV es TSV" se corrige con la sensibilidad, no solo con la especificidad', () => {
    const item = datos.auditoria.find((a) => a.afirmacionErronea.includes('si da TSV es TSV'));
    const mito3 = CRUDO.match(/3\. \*\*Mito: "El algoritmo de Brugada[^\n]*\n[^\n]*/)[0];
    for (const texto of [item.correccionVerificada, mito3]) {
      expect(texto).toMatch(/sensibilidad[^.]*89%/);
      expect(texto).toContain('90,3%');
      expect(texto).toMatch(/error contrario/);
    }
    expect(item.correccionVerificada).toContain('no autoriza a tratar como TSV');
  });

  it('la alarma del monitor: artefacto primero, ECG de 12 derivaciones si hay dudas', () => {
    const item = datos.auditoria.find((a) => a.afirmacionErronea.includes('alarma de TV'));
    expect(item.correccionVerificada.indexOf('24786818')).toBeLessThan(item.correccionVerificada.indexOf('32102049'));
    expect(item.correccionVerificada).toContain('ECG de 12 derivaciones');
    expect(item.correccionVerificada).toMatch(/56/);
  });

  it('A01 dice lo mismo que la matriz en el mito 4 y en la pregunta 5', () => {
    const mito4 = CRUDO.match(/4\. \*\*Mito: "La alarma de TV[^\n]*\n[^\n]*/)[0];
    expect(mito4.indexOf('24786818')).toBeLessThan(mito4.indexOf('32102049'));
    expect(mito4).toContain('ECG de 12 derivaciones');
    const p5 = CRUDO.match(/### Pregunta 5[\s\S]*?(?=### Pregunta 6)/)[0];
    expect(p5).toMatch(/sensibilidad[^.]*89%/);
    expect(p5).toContain('90,3%');
    expect(p5).toMatch(/error contrario/);
  });

  it('el error de origen no acusa a nadie', () => {
    for (const a of datos.auditoria) {
      expect(a.fuenteError).not.toMatch(/\b(residente|enfermer|colega|error de)\b/i);
    }
  });
});

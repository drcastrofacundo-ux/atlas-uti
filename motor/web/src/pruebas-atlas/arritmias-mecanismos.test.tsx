/// <reference types="vite/client" />
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import a01Crudo from '../../../../atlas/arritmias/modulos/A01-electrofisiologia-lectura-ritmo.md?raw';
import {
  CICLO_REENTRADA_MS,
  ENTRADA_MS,
  FOCO,
  LENTA_MS,
  NSA,
  TARDIO,
  TEMPRANO,
  VUELTA_MS,
  cicloMarcapaso,
  colaReentrada,
  estadoReentrada,
  puntoBloqueado,
  puntoEnCircuito,
  voltajeMarcapaso,
  voltajePorPuntos,
} from '../../../../atlas/arritmias/visuales/mecanismos';
import { PREGUNTAS } from '../../../../atlas/arritmias/visuales/cincoPreguntas';
import { TEXTOS_MECANISMOS } from '../../../../atlas/arritmias/visuales/textos';
import { Mecanismos } from '../../../../atlas/arritmias/visuales/VisualMecanismos';
import { CincoPreguntas } from '../../../../atlas/arritmias/visuales/VisualCincoPreguntas';

const a01 = a01Crudo.replace(/\r\n/g, '\n');

function segundaSubida(puntos: ReadonlyArray<readonly [number, number]>): number | null {
  for (let i = 1; i < puntos.length; i++) {
    const [t0, v0] = puntos[i - 1];
    const [t1, v1] = puntos[i];
    if (t0 > 100 && (v1 - v0) / (t1 - t0) > 2) return t0;
  }
  return null;
}

describe('automatismo', () => {
  it('el foco con pendiente más empinada dispara antes: el que más rápido lo hace manda', () => {
    expect(cicloMarcapaso(FOCO)).toBeLessThan(cicloMarcapaso(NSA));
    expect(voltajeMarcapaso(0, NSA)).toBe(-60);
    const rampa = (NSA.umbral - NSA.reposo) / NSA.pendiente;
    expect(voltajeMarcapaso(rampa, NSA)).toBeCloseTo(NSA.umbral);
    expect(voltajeMarcapaso(rampa + 0.2 * NSA.duracionPaMs, NSA)).toBeCloseTo(20);
  });
});

describe('actividad gatillada', () => {
  it('temprano: el latido extra sale antes de volver al reposo', () => {
    const t = segundaSubida(TEMPRANO)!;
    expect(t).not.toBeNull();
    const antes = TEMPRANO.filter(([ms]) => ms > 10 && ms <= t).map(([, mv]) => mv);
    expect(Math.min(...antes)).toBeGreaterThan(-90);
  });

  it('tardío: el latido extra sale después de la repolarización completa', () => {
    const t = segundaSubida(TARDIO)!;
    expect(t).not.toBeNull();
    expect(TARDIO.some(([ms, mv]) => ms > 10 && ms < t && mv === -90)).toBe(true);
  });

  it('voltajePorPuntos interpola', () => {
    expect(voltajePorPuntos(TEMPRANO, 5)).toBeCloseTo(-35);
    expect(voltajePorPuntos(TEMPRANO, 5000)).toBe(-90);
  });
});

describe('reentrada', () => {
  it('el circuito se recorre en 400 unidades', () => {
    expect(puntoEnCircuito(0)).toEqual({ x: 100, y: 40 });
    expect(puntoEnCircuito(40)).toEqual({ x: 140, y: 40 });
    expect(puntoEnCircuito(160)).toEqual({ x: 140, y: 160 });
    expect(puntoEnCircuito(200)).toEqual({ x: 100, y: 160 });
    expect(puntoEnCircuito(300)).toEqual({ x: 60, y: 100 });
    expect(puntoEnCircuito(400)).toEqual({ x: 100, y: 40 });
  });

  it('entrada una sola vez; después baja lento, vuelve y sigue sin otro impulso', () => {
    expect(estadoReentrada(0).tramo).toBe('entrada');
    expect(estadoReentrada(ENTRADA_MS)).toEqual({ tramo: 'via-lenta', progreso: 0, s: 0 });
    expect(estadoReentrada(ENTRADA_MS + LENTA_MS)).toEqual({ tramo: 'retorno', progreso: 0, s: 200 });
    expect(estadoReentrada(ENTRADA_MS + VUELTA_MS)).toEqual({ tramo: 'via-lenta', progreso: 0, s: 0 });
    expect(CICLO_REENTRADA_MS).toBeGreaterThan(ENTRADA_MS + 3 * VUELTA_MS);
  });

  it('el impulso que entra por el camino que se bloquea se detiene en el bloqueo', () => {
    expect(puntoBloqueado(0)).toEqual({ x: 100, y: 40 });
    expect(puntoBloqueado(1)).toEqual({ x: 60, y: 60 });
  });

  it('la cola (longitud de onda) termina en el frente', () => {
    const cola = colaReentrada(250);
    expect(cola[cola.length - 1]).toEqual(puntoEnCircuito(250));
    expect(cola).toHaveLength(16);
  });
});

describe('los textos salen de A01', () => {
  it('mecanismos (§1.1, §1.2 y §2.1)', () => {
    const todos = [
      ...TEXTOS_MECANISMOS.automatismo,
      TEXTOS_MECANISMOS.manda,
      TEXTOS_MECANISMOS.gatillada.comun,
      TEXTOS_MECANISMOS.gatillada.temprano,
      TEXTOS_MECANISMOS.gatillada.tardio,
      ...TEXTOS_MECANISMOS.reentrada,
      ...Object.values(TEXTOS_MECANISMOS.rotulosReentrada),
    ];
    for (const t of todos) expect(a01).toContain(t);
  });

  it('las cinco preguntas de §1.3, en orden, con su "por qué" y sus ramas textuales', () => {
    expect(PREGUNTAS.map((p) => p.id)).toEqual(['estado', 'fc', 'qrs', 'regularidad', 'ondasP']);
    for (const p of PREGUNTAS) {
      expect(a01).toContain(`| ${p.numero} | ${p.pregunta} | ${p.porque} |`);
      for (const r of p.ramas) {
        expect(p.porque).toContain(r.si);
        expect(p.porque).toContain(r.entonces);
      }
    }
  });
});

describe('render', () => {
  it('Mecanismos: tres pestañas accesibles, automatismo por defecto', () => {
    const html = renderToStaticMarkup(<Mecanismos spec={{ tipo: 'mecanismos' }} />);
    expect(html).toContain('role="tablist"');
    expect(html.match(/role="tab"/g)).toHaveLength(3);
    expect(html).toMatch(/aria-selected="true"[^>]*>Automatismo</);
    expect(html).toContain('role="tabpanel"');
  });

  it('Mecanismos con "inicial": "reentrada" abre esa pestaña', () => {
    const html = renderToStaticMarkup(<Mecanismos spec={{ tipo: 'mecanismos', inicial: 'reentrada' }} />);
    expect(html).toMatch(/aria-selected="true"[^>]*>Reentrada</);
    expect(html).toContain('Brecha excitable');
  });

  it('CincoPreguntas: cinco nodos en orden', () => {
    const html = renderToStaticMarkup(<CincoPreguntas spec={{ tipo: 'cinco-preguntas' }} />);
    expect(html.match(/class="flujo-nodo"/g)).toHaveLength(5);
    expect(html.indexOf('¿Tiene pulso y está estable?')).toBeLessThan(html.indexOf('¿Qué relación hay entre P y QRS?'));
  });
});

/// <reference types="vite/client" />
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import a01Crudo from '../../../../atlas/arritmias/modulos/A01-electrofisiologia-lectura-ritmo.md?raw';
import { CASOS } from '../../../../atlas/arritmias/simuladores/cincoPreguntas/casos';
import {
  OPCIONES,
  ORDEN,
  iniciar,
  preguntasDelCaso,
  respuestaCorrecta,
  responder,
} from '../../../../atlas/arritmias/simuladores/cincoPreguntas/logica';
import { SimuladorCincoPreguntas, pistaQrs } from '../../../../atlas/arritmias/simuladores/cincoPreguntas/SimuladorCincoPreguntas';
import { PRESETS } from '../visuales/ecg/presets';

const a01 = a01Crudo.replace(/\r\n/g, '\n');

describe('casos', () => {
  it('ids únicos', () => {
    expect(new Set(CASOS.map((c) => c.id)).size).toBe(CASOS.length);
  });

  it('estable: las cinco preguntas; inestable o sin pulso: se corta en la primera', () => {
    for (const c of CASOS) {
      expect(preguntasDelCaso(c)).toEqual(c.respuestas.estado === 'estable' ? ORDEN : ['estado']);
    }
  });

  it('cada respuesta correcta está entre las opciones de su pregunta', () => {
    for (const c of CASOS) {
      for (const p of preguntasDelCaso(c)) {
        expect(OPCIONES[p].map((o) => o.valor), `${c.id}/${p}`).toContain(respuestaCorrecta(c, p));
      }
    }
  });

  it('en los casos estables, lo que se pide leer es lo que dibuja el trazado', () => {
    for (const c of CASOS.filter((x) => x.respuestas.estado === 'estable')) {
      const { fc, qrs, regularidad, ondasP } = PRESETS[c.ritmo].caracteristicas;
      expect({ fc: c.respuestas.fc, qrs: c.respuestas.qrs, regularidad: c.respuestas.regularidad, ondasP: c.respuestas.ondasP }, c.id).toEqual({
        fc,
        qrs,
        regularidad,
        ondasP,
      });
    }
  });

  it('cada resultado cita secciones que existen en A01 y solo PMID que ya están en A01', () => {
    for (const c of CASOS) {
      const secciones = [...c.resultado.fuente.matchAll(/§(\d\.\d)/g)].map((m) => m[1]);
      expect(secciones.length, c.id).toBeGreaterThan(0);
      for (const s of secciones) expect(a01, `${c.id} cita §${s}`).toContain(`### ${s}`);
      const texto = [c.escena, c.resultado.queEs, c.resultado.conducta, c.resultado.nuncaHacer ?? ''].join(' ');
      for (const [, pmid] of texto.matchAll(/PMID (\d+)/g)) expect(a01, `${c.id} cita PMID ${pmid}`).toContain(`PMID ${pmid}`);
    }
  });
});

describe('responder', () => {
  const caso = CASOS.find((c) => c.id === 'tv-infarto')!;

  it('la correcta avanza y cuenta como acierto al primer intento', () => {
    const e = responder(caso, iniciar(), 'estable');
    expect(e.paso).toBe(1);
    expect(e.aciertosPrimerIntento).toBe(1);
    expect(e.ultima).toEqual({ pregunta: 'estado', opcion: 'estable', correcta: true });
  });

  it('la incorrecta no avanza; acertar después no suma acierto al primer intento', () => {
    let e = responder(caso, iniciar(), 'inestable');
    expect(e.paso).toBe(0);
    expect(e.ultima?.correcta).toBe(false);
    e = responder(caso, e, 'estable');
    expect(e.paso).toBe(1);
    expect(e.aciertosPrimerIntento).toBe(0);
  });

  it('termina después de la última pregunta y no cambia más', () => {
    let e = iniciar();
    for (const p of preguntasDelCaso(caso)) e = responder(caso, e, respuestaCorrecta(caso, p));
    expect(e.terminado).toBe(true);
    expect(e.aciertosPrimerIntento).toBe(5);
    expect(responder(caso, e, 'estable')).toBe(e);
  });

  it('un caso sin pulso termina con la primera respuesta', () => {
    const fv = CASOS.find((c) => c.ritmo === 'fv')!;
    expect(responder(fv, iniciar(), 'sin-pulso').terminado).toBe(true);
  });
});

describe('render', () => {
  it('muestra los casos, el monitor y la primera pregunta', () => {
    const html = renderToStaticMarkup(<SimuladorCincoPreguntas />);
    expect(html).toContain('Las cinco preguntas frente al monitor');
    expect(html).toContain('Pregunta 1 de 5: ¿Tiene pulso y está estable?');
    expect(html).toContain('ecg-svg');
    expect(html).toContain('role="status"');
    expect(html.match(/class="btn-preset sim-caso"/g)).toHaveLength(CASOS.length);
  });
});

describe('pista del QRS', () => {
  it('ancho constante: un valor; variable: rango; sin datos: nada', () => {
    expect(pistaQrs([90, 90.2])).toBe('En este trazado, el QRS mide 90 ms.');
    expect(pistaQrs([140, 110, 180])).toBe('En este trazado, el QRS mide entre 110 y 180 ms.');
    expect(pistaQrs([])).toBeNull();
  });
});

describe('caso sin pulso', () => {
  it('la conducta nombra el ritmo del trazado y remite a A09', () => {
    const fv = CASOS.find((c) => c.ritmo === 'fv')!;
    expect(fv.resultado.conducta).toContain('FV');
    expect(fv.resultado.conducta).toContain('A09');
    expect(fv.resultado.conducta).not.toMatch(/^Si el paciente no tiene pulso/);
    expect(fv.resultado.conducta).not.toContain('§');
    expect(fv.resultado.queEs).toContain('fibrilación ventricular');
  });
});

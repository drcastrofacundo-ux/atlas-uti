import { describe, it, expect } from 'vitest';
import { PAPEL, DT_MS, msAMm, mvAMm } from './papel';
import { crearRng } from './azar';
import { generarTira } from './generador';
import { PRESETS, type RitmoId } from './presets';
import { coeficienteVariacionRr, fcPromedio, medidasCalibre, puntosSvg } from './medidas';
import { RITMOS_ECG } from '../../../scripts/lib/directivas.mjs';

const RITMOS = Object.keys(PRESETS) as RitmoId[];

describe('papel', () => {
  it('25 mm/s: 40 ms son 1 mm chico, 200 ms un cuadro grande y 1 s son 25 mm', () => {
    expect(msAMm(40)).toBe(PAPEL.mmChico);
    expect(msAMm(200)).toBe(PAPEL.mmGrande);
    expect(msAMm(1000)).toBe(25);
  });

  it('10 mm/mV', () => {
    expect(mvAMm(1)).toBe(10);
    expect(mvAMm(0.1)).toBeCloseTo(1);
  });
});

describe('crearRng', () => {
  it('misma semilla, misma secuencia; valores en [0, 1)', () => {
    const a = crearRng(42);
    const b = crearRng(42);
    const xs = Array.from({ length: 50 }, () => a());
    const ys = Array.from({ length: 50 }, () => b());
    expect(xs).toEqual(ys);
    for (const x of xs) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
    expect(crearRng(43)()).not.toBe(xs[0]);
  });
});

describe('generarTira', () => {
  it('una muestra cada 4 ms durante toda la tira', () => {
    const t = generarTira('sinusal', { segundos: 6 });
    expect(t.dtMs).toBe(DT_MS);
    expect(t.duracionMs).toBe(6000);
    expect(t.valores).toHaveLength(6000 / DT_MS + 1);
  });

  it('es determinística con la semilla, y otra semilla cambia la FA', () => {
    expect(generarTira('fa', { semilla: 3 }).valores).toEqual(generarTira('fa', { semilla: 3 }).valores);
    expect(generarTira('fa', { semilla: 3 }).valores).not.toEqual(generarTira('fa', { semilla: 4 }).valores);
  });

  it('sinusal: PR 160, QRS 90, RR 800 (75 por minuto)', () => {
    const t = generarTira('sinusal');
    expect(medidasCalibre(t)).toEqual([
      { etiqueta: 'PR', desdeMs: 140, hastaMs: 300, valorMs: 160 },
      { etiqueta: 'QRS', desdeMs: 300, hastaMs: 390, valorMs: 90 },
      { etiqueta: 'RR', desdeMs: 300, hastaMs: 1100, valorMs: 800 },
    ]);
    expect(fcPromedio(t)).toBe(75);
  });

  it('sinusal: el pico de R cae dentro del QRS y entre latidos la línea vuelve a cero', () => {
    const t = generarTira('sinusal');
    const primerLatido = t.valores.slice(0, 1100 / DT_MS);
    const iPico = primerLatido.indexOf(Math.max(...primerLatido));
    expect(iPico * DT_MS).toBeGreaterThanOrEqual(300);
    expect(iPico * DT_MS).toBeLessThanOrEqual(390);
    expect(t.valores[800 / DT_MS]).toBe(0);
  });

  it('FV y asistolia no tienen latidos ni calibres', () => {
    for (const id of ['fv', 'asistolia'] as const) {
      const t = generarTira(id);
      expect(t.latidos).toEqual([]);
      expect(medidasCalibre(t)).toEqual([]);
      expect(fcPromedio(t)).toBeNull();
    }
  });
});

describe('presets', () => {
  it('los ritmos del generador son exactamente los que acepta la directiva', () => {
    expect([...RITMOS].sort()).toEqual([...RITMOS_ECG].sort());
  });

  it.each(RITMOS)('%s: la T empieza después del final del QRS', (id) => {
    for (const l of generarTira(id).latidos) {
      expect(l.inicioQrs + l.qtMs - l.tMs).toBeGreaterThan(l.inicioQrs + l.qrsMs);
    }
  });

  it.each(RITMOS)('%s: QRS ancho ≥ 120 ms o estrecho < 120 ms, según el preset', (id) => {
    const { qrs } = PRESETS[id].caracteristicas;
    const latidos = generarTira(id).latidos;
    if (qrs === null) {
      expect(latidos).toEqual([]);
      return;
    }
    expect(latidos.length).toBeGreaterThan(3);
    for (const l of latidos) {
      if (qrs === 'ancho') expect(l.qrsMs).toBeGreaterThanOrEqual(120);
      else expect(l.qrsMs).toBeLessThan(120);
    }
  });

  it.each(RITMOS)('%s: regular o irregular, según el preset', (id) => {
    const { regularidad } = PRESETS[id].caracteristicas;
    for (const semilla of [1, 7, 23]) {
      const cv = coeficienteVariacionRr(generarTira(id, { semilla }));
      if (regularidad === null) expect(cv).toBeNull();
      else if (regularidad === 'regular') expect(cv!).toBeLessThan(0.01);
      else expect(cv!).toBeGreaterThan(0.08);
    }
  });

  it.each(RITMOS)('%s: la FC cae en la categoría del preset', (id) => {
    const { fc } = PRESETS[id].caracteristicas;
    for (const semilla of [1, 7, 23]) {
      const lpm = fcPromedio(generarTira(id, { semilla }));
      if (fc === null) expect(lpm).toBeNull();
      else if (fc === 'taquicardia') expect(lpm!).toBeGreaterThan(100);
      else if (fc === 'bradicardia') expect(lpm!).toBeLessThan(60);
      else {
        expect(lpm!).toBeGreaterThanOrEqual(60);
        expect(lpm!).toBeLessThanOrEqual(100);
      }
    }
  });

  it.each(RITMOS)('%s: ondas P según el preset', (id) => {
    const { ondasP } = PRESETS[id].caracteristicas;
    const latidos = generarTira(id).latidos;
    if (ondasP === 'una-por-qrs') expect(latidos.every((l) => l.inicioP !== null)).toBe(true);
    else if (ondasP !== null) expect(latidos.every((l) => l.inicioP === null)).toBe(true);
  });
});

describe('puntosSvg', () => {
  it('x en mm a 25 mm/s e y en mm a 10 mm/mV desde la línea de base', () => {
    const t = generarTira('sinusal');
    const puntos = puntosSvg(t, 15).split(' ');
    expect(puntos).toHaveLength(t.valores.length);
    expect(puntos[0]).toBe('0,15');
    const iQrs = 300 / DT_MS;
    const [x, y] = puntos[iQrs].split(',').map(Number);
    expect(x).toBe(msAMm(300));
    expect(y).toBeCloseTo(15 - mvAMm(t.valores[iQrs]), 2);
  });
});

describe('trazado a nivel de muestras', () => {
  it('artefacto-tv: cada QRS dentro del ruido es el punto más alto y más empinado de su entorno', () => {
    for (const semilla of [1, 7, 23]) {
      const t = generarTira('artefacto-tv', { semilla });
      const v = t.valores;
      const dentro = t.latidos.filter((l) => l.inicioQrs > 1500 && l.inicioQrs + l.qrsMs < 4500);
      expect(dentro.length).toBeGreaterThanOrEqual(2);
      const cerca = (ms: number) => t.latidos.some((l) => ms >= l.inicioQrs - 60 && ms <= l.inicioQrs + l.qrsMs + 60);
      let maxRuido = 0;
      let pendRuido = 0;
      for (let i = 1; i < v.length; i++) {
        const ms = i * DT_MS;
        if (ms < 1500 || ms > 4500 || cerca(ms)) continue;
        maxRuido = Math.max(maxRuido, Math.abs(v[i]));
        pendRuido = Math.max(pendRuido, Math.abs(v[i] - v[i - 1]));
      }
      for (const l of dentro) {
        const i0 = Math.round(l.inicioQrs / DT_MS);
        const i1 = Math.round((l.inicioQrs + l.qrsMs) / DT_MS);
        let pico = -Infinity;
        let pend = 0;
        for (let i = i0; i <= i1; i++) {
          pico = Math.max(pico, v[i]);
          pend = Math.max(pend, Math.abs(v[i] - v[i - 1]));
        }
        expect(pico).toBeGreaterThan(1.0);
        expect(pico).toBeGreaterThan(maxRuido * 1.5);
        expect(pend).toBeGreaterThan(pendRuido * 1.2);
      }
    }
  });

  it('artefacto-tv: el ruido entra y sale con rampa, sin saltos verticales', () => {
    const v = generarTira('artefacto-tv').valores;
    for (const ms of [1500, 4500]) {
      const i = ms / DT_MS;
      expect(Math.abs(v[i + 1] - v[i - 1])).toBeLessThan(0.05);
    }
  });

  it('aleteo-2-1: el serrucho se repite cada ~200 ms en el trazado', () => {
    const v = generarTira('aleteo-2-1').valores;
    const corr = (lag: number) => {
      let s = 0;
      for (let i = 0; i + lag < v.length; i++) s += v[i] * v[i + lag];
      return s / (v.length - lag);
    };
    const l200 = corr(200 / DT_MS);
    expect(l200).toBeGreaterThan(corr(100 / DT_MS));
    expect(l200).toBeGreaterThan(corr(148 / DT_MS));
    expect(l200).toBeGreaterThan(corr(252 / DT_MS));
  });
});

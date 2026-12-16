import { generarTira, type Tira } from '@motor/visuales/ecg/generador';
import type { Latido } from '@motor/visuales/ecg/latido';

/** Un latido sinusal del generador del motor, en una ventana de 1,1 s (P a los 140 ms, QRS a los 300). */
export const CICLO_MS = 1100;
export const TIRA_BASE: Tira = generarTira('sinusal', { segundos: CICLO_MS / 1000, semilla: 1 });
export const LATIDO_BASE: Latido = TIRA_BASE.latidos[0];

const r1 = (n: number) => Math.round(n * 10) / 10;

export const xDe = (tMs: number, ancho: number, cicloMs = CICLO_MS): number => (tMs / cicloMs) * ancho;

/** Puntos de un <polyline> para una serie muestreada cada dtMs; y0 es la línea de base y `escala` px por unidad. */
export function polilinea(valores: readonly number[], dtMs: number, ancho: number, y0: number, escala: number, cicloMs = CICLO_MS): string {
  return valores.map((v, i) => `${r1(xDe(i * dtMs, ancho, cicloMs))},${r1(y0 - v * escala)}`).join(' ');
}

/** Muestrea una función del tiempo en [0, cicloMs]. */
export function muestrear(f: (t: number) => number, cicloMs = CICLO_MS, dtMs = 4): number[] {
  const out: number[] = [];
  for (let t = 0; t <= cicloMs; t += dtMs) out.push(f(t));
  return out;
}

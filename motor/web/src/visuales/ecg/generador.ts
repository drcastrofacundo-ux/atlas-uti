import { crearRng } from './azar';
import { ondaLatido, type Latido } from './latido';
import { DT_MS } from './papel';
import { PRESETS, type RitmoId } from './presets';

export interface Tira {
  ritmo: RitmoId;
  duracionMs: number;
  dtMs: number;
  /** mV, una muestra cada dtMs desde 0 hasta duracionMs inclusive. */
  valores: number[];
  latidos: Latido[];
}

export interface OpcionesTira {
  segundos?: number;
  semilla?: number;
}

export function generarTira(ritmo: RitmoId, { segundos = 6, semilla = 1 }: OpcionesTira = {}): Tira {
  const preset = PRESETS[ritmo];
  const rng = crearRng(semilla);
  const duracionMs = Math.round(segundos * 1000);
  const latidos = preset.latidos(duracionMs, rng);
  const linea = preset.linea(rng);
  const n = Math.round(duracionMs / DT_MS) + 1;
  const valores = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    const t = i * DT_MS;
    let v = linea(t);
    for (const l of latidos) {
      if (t >= (l.inicioP ?? l.inicioQrs) && t <= l.inicioQrs + l.qtMs) v += ondaLatido(l, t);
    }
    valores[i] = Math.round(v * 1000) / 1000 || 0;
  }
  return { ritmo, duracionMs, dtMs: DT_MS, valores, latidos };
}

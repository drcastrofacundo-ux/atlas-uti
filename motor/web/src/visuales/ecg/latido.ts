import { entre } from './azar';

export type FormaQrs = 'angosto' | 'ancho';

/** Un latido dibujado. Tiempos en ms desde el comienzo de la tira, voltajes en mV. */
export interface Latido {
  inicioP: number | null;
  pMs: number;
  pMv: number;
  inicioQrs: number;
  qrsMs: number;
  qMv: number;
  rMv: number;
  sMv: number;
  forma: FormaQrs;
  stMv: number;
  /** Del comienzo del QRS al final de la T. */
  qtMs: number;
  tMs: number;
  tMv: number;
}

/** Morfología de un latido, sin ubicar en el tiempo. prMs null = sin onda P. */
export type Morfologia = Omit<Latido, 'inicioP' | 'inicioQrs'> & { prMs: number | null };

const medioSeno = (t: number, inicio: number, dur: number): number =>
  t < inicio || t > inicio + dur ? 0 : Math.sin((Math.PI * (t - inicio)) / dur);

function interpolar(puntos: ReadonlyArray<readonly [number, number]>, x: number): number {
  for (let i = 1; i < puntos.length; i++) {
    const [x0, y0] = puntos[i - 1];
    const [x1, y1] = puntos[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return puntos[puntos.length - 1][1];
}

/** Voltaje (mV) que aporta un latido en el instante t (ms). */
export function ondaLatido(l: Latido, t: number): number {
  let v = 0;
  if (l.inicioP !== null) v += l.pMv * medioSeno(t, l.inicioP, l.pMs);
  const x = (t - l.inicioQrs) / l.qrsMs;
  if (x >= 0 && x <= 1) {
    const puntos: ReadonlyArray<readonly [number, number]> =
      l.forma === 'angosto'
        ? [[0, 0], [0.15, -l.qMv], [0.45, l.rMv], [0.75, -l.sMv], [1, l.stMv]]
        : [[0, 0], [0.35, 0.7 * l.rMv], [0.6, l.rMv], [0.9, -l.sMv], [1, l.stMv]];
    v += interpolar(puntos, x);
  }
  const finQrs = l.inicioQrs + l.qrsMs;
  const inicioT = l.inicioQrs + l.qtMs - l.tMs;
  if (t > finQrs && t < inicioT) v += l.stMv;
  v += l.tMv * medioSeno(t, inicioT, l.tMs);
  return v;
}

function ubicar(m: Morfologia, inicioQrs: number): Latido {
  const { prMs, ...resto } = m;
  return { ...resto, inicioQrs, inicioP: prMs === null ? null : inicioQrs - prMs };
}

/** Latidos a RR fijo, el primero a los `primeroMs`. */
export function latidosRegulares(duracionMs: number, rrMs: number, m: Morfologia, primeroMs = 300): Latido[] {
  const out: Latido[] = [];
  for (let t = primeroMs; t < duracionMs; t += rrMs) out.push(ubicar(m, t));
  return out;
}

/** Latidos con RR al azar entre rrMin y rrMax; `variar` cambia la morfología latido a latido. */
export function latidosIrregulares(
  duracionMs: number,
  rrMin: number,
  rrMax: number,
  rng: () => number,
  m: Morfologia,
  variar?: (m: Morfologia, rng: () => number) => Morfologia,
  primeroMs = 300
): Latido[] {
  const out: Latido[] = [];
  let t = primeroMs;
  while (t < duracionMs) {
    out.push(ubicar(variar ? variar(m, rng) : m, t));
    t += entre(rng, rrMin, rrMax);
  }
  return out;
}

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

/** Campana gaussiana de pico 1 centrada en c con ancho sigma (ms). */
const campana = (t: number, c: number, sigma: number): number => Math.exp(-0.5 * ((t - c) / sigma) ** 2);

/** Campana asimétrica: sube con sigmaIzq y baja con sigmaDer, como la onda T. */
const campanaAsimetrica = (t: number, c: number, sigmaIzq: number, sigmaDer: number): number =>
  campana(t, c, t < c ? sigmaIzq : sigmaDer);

/**
 * Voltaje (mV) que aporta un latido en el instante t (ms).
 * Cada onda es una suma de campanas suaves (no rectas), para que el trazado se parezca a un ECG real:
 * P redondeada, QRS angosto y agudo o ancho y empastado, T asimétrica (sube lento, baja más rápido).
 */
export function ondaLatido(l: Latido, t: number): number {
  let v = 0;
  if (l.inicioP !== null) v += l.pMv * campana(t, l.inicioP + 0.5 * l.pMs, 0.2 * l.pMs);
  const q0 = l.inicioQrs;
  const d = l.qrsMs;
  if (l.forma === 'angosto') {
    v -= l.qMv * campana(t, q0 + 0.14 * d, 0.05 * d);
    v += l.rMv * campana(t, q0 + 0.42 * d, 0.085 * d);
    v -= l.sMv * campana(t, q0 + 0.68 * d, 0.075 * d);
  } else {
    // Ancho: subida lenta y empastada, meseta con muesca y bajada a una S corta.
    v += 0.8 * l.rMv * campana(t, q0 + 0.4 * d, 0.13 * d);
    v += 0.5 * l.rMv * campana(t, q0 + 0.62 * d, 0.09 * d);
    v -= l.sMv * campana(t, q0 + 0.88 * d, 0.06 * d);
  }
  const finQrs = q0 + d;
  const inicioT = q0 + l.qtMs - l.tMs;
  if (t > finQrs && t < inicioT) v += l.stMv;
  v += l.tMv * campanaAsimetrica(t, inicioT + 0.55 * l.tMs, 0.24 * l.tMs, 0.15 * l.tMs);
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

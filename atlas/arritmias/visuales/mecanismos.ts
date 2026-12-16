// ---------- Automatismo ----------
export interface Marcapaso {
  reposo: number;
  umbral: number;
  /** mV por ms de despolarización espontánea. */
  pendiente: number;
  duracionPaMs: number;
}

export const NSA: Marcapaso = { reposo: -60, umbral: -40, pendiente: 0.04, duracionPaMs: 200 };
export const FOCO: Marcapaso = { reposo: -60, umbral: -40, pendiente: 0.1, duracionPaMs: 200 };
export const CICLO_AUTOMATISMO_MS = 1400;

export const cicloMarcapaso = (m: Marcapaso): number => (m.umbral - m.reposo) / m.pendiente + m.duracionPaMs;

export function voltajeMarcapaso(t: number, m: Marcapaso): number {
  const ciclo = cicloMarcapaso(m);
  const tc = ((t % ciclo) + ciclo) % ciclo;
  const rampa = (m.umbral - m.reposo) / m.pendiente;
  if (tc < rampa) return m.reposo + m.pendiente * tc;
  const f = (tc - rampa) / m.duracionPaMs;
  return f < 0.2 ? m.umbral + (20 - m.umbral) * (f / 0.2) : 20 + (m.reposo - 20) * ((f - 0.2) / 0.8);
}

// ---------- Actividad gatillada ----------
export type Puntos = ReadonlyArray<readonly [number, number]>;
export const CICLO_GATILLADA_MS = 900;

/** Pospotencial temprano: durante la repolarización (fase 3) la membrana vuelve a subir y dispara antes de llegar al reposo. */
export const TEMPRANO: Puntos = [
  [0, -90], [10, 20], [40, 5], [250, 0], [320, -40], [360, -25], [370, 15], [400, 5], [550, 0], [650, -90], [900, -90],
];

/** Pospotencial tardío: después de la repolarización completa aparece una oscilación que alcanza el umbral. */
export const TARDIO: Puntos = [
  [0, -90], [10, 20], [40, 5], [250, 0], [330, -90], [420, -70], [440, -60], [450, 20], [480, 5], [650, 0], [730, -90], [900, -90],
];

export function voltajePorPuntos(puntos: Puntos, t: number): number {
  if (t <= puntos[0][0]) return puntos[0][1];
  for (let i = 1; i < puntos.length; i++) {
    const [t0, v0] = puntos[i - 1];
    const [t1, v1] = puntos[i];
    if (t <= t1) return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
  }
  return puntos[puntos.length - 1][1];
}

// ---------- Reentrada ----------
// Circuito (coordenadas del SVG 200 × 200): entrada de (100,10) a (100,40); el lazo va
// (100,40) → (140,40) → camino que conduce lento (140,160) → (60,160) → camino que se bloquea
// en un sentido, recorrido hacia arriba (60,40) → (100,40). Largo total: 400.
export const ENTRADA_MS = 800;
export const LENTA_MS = 1800;
export const RETORNO_MS = 600;
export const VUELTA_MS = LENTA_MS + RETORNO_MS;
export const CICLO_REENTRADA_MS = ENTRADA_MS + 6 * VUELTA_MS;

export type EstadoReentrada =
  | { tramo: 'entrada'; progreso: number }
  | { tramo: 'via-lenta' | 'retorno'; progreso: number; s: number };

export function estadoReentrada(t: number): EstadoReentrada {
  if (t < ENTRADA_MS) return { tramo: 'entrada', progreso: t / ENTRADA_MS };
  const tv = (t - ENTRADA_MS) % VUELTA_MS;
  if (tv < LENTA_MS) {
    const progreso = tv / LENTA_MS;
    return { tramo: 'via-lenta', progreso, s: 200 * progreso };
  }
  const progreso = (tv - LENTA_MS) / RETORNO_MS;
  return { tramo: 'retorno', progreso, s: 200 + 200 * progreso };
}

export function puntoEnCircuito(s: number): { x: number; y: number } {
  const L = ((s % 400) + 400) % 400;
  if (L < 40) return { x: 100 + L, y: 40 };
  if (L < 160) return { x: 140, y: 40 + (L - 40) };
  if (L < 240) return { x: 140 - (L - 160), y: 160 };
  if (L < 360) return { x: 60, y: 160 - (L - 240) };
  return { x: 60 + (L - 360), y: 40 };
}

/** El impulso que entra por el camino que se bloquea: avanza y se detiene en el bloqueo (60,60). */
export function puntoBloqueado(p: number): { x: number; y: number } {
  const s = Math.min(p * 1.5, 1) * 60;
  return s <= 40 ? { x: 100 - s, y: 40 } : { x: 60, y: 40 + (s - 40) };
}

/** Puntos de la cola del frente (tejido en período refractario): de s - largo a s. */
export function colaReentrada(s: number, largo = 120, paso = 8): Array<{ x: number; y: number }> {
  const out: Array<{ x: number; y: number }> = [];
  for (let d = largo; d >= 0; d -= paso) out.push(puntoEnCircuito(s - d));
  return out;
}

/** Duración con que el frente bloqueado llega al bloqueo, desde que termina la entrada. */
export const BLOQUEADO_MS = 533;
/** Período refractario del dibujo: la cola cubre lo que el frente recorrió en este tiempo. */
export const REFRACTARIO_MS = 360;
/** Cuadro fijo para movimiento reducido o pausa: el frente lento acaba de llegar abajo y vuelve. */
export const CUADRO_ESTATICO_MS = ENTRADA_MS + LENTA_MS;

/**
 * Progreso (0 a 1) del frente que sale del cruce por el camino que se bloquea. Parte junto con
 * el frente lento, cuando termina la entrada; es null antes de eso y cuando ya no se dibuja.
 */
export function progresoBloqueado(t: number): number | null {
  if (t < ENTRADA_MS || t >= ENTRADA_MS + LENTA_MS) return null;
  return Math.min((t - ENTRADA_MS) / BLOQUEADO_MS, 1);
}

/** Distancia total recorrida por el frente en el circuito desde que terminó la entrada (0 antes). */
export function recorridoReentrada(t: number): number {
  if (t <= ENTRADA_MS) return 0;
  const vueltas = Math.floor((t - ENTRADA_MS) / VUELTA_MS);
  const e = estadoReentrada(t);
  return vueltas * 400 + (e.tramo === 'entrada' ? 0 : e.s);
}

/**
 * Cola del frente (tejido refractario) como las posiciones que el frente ocupó en los últimos
 * REFRACTARIO_MS: nunca cubre tejido todavía no excitado, y es más corta donde la conducción es lenta.
 */
export function colaPorTiempo(t: number, muestras = 16): Array<{ x: number; y: number }> {
  if (t <= ENTRADA_MS) return [];
  const out: Array<{ x: number; y: number }> = [];
  for (let k = muestras - 1; k >= 0; k--) {
    const tt = Math.max(t - (k * REFRACTARIO_MS) / (muestras - 1), ENTRADA_MS);
    out.push(puntoEnCircuito(recorridoReentrada(tt)));
  }
  return out;
}

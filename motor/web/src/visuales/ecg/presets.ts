import { entre } from './azar';
import { latidosIrregulares, latidosRegulares, type Latido, type Morfologia } from './latido';

export type RitmoId =
  | 'sinusal'
  | 'taquicardia-sinusal'
  | 'bradicardia-sinusal'
  | 'fa'
  | 'aleteo-2-1'
  | 'trnav'
  | 'tv-monomorfa'
  | 'fa-preexcitada'
  | 'torsades'
  | 'fv'
  | 'asistolia'
  | 'artefacto-tv';

export type CategoriaFc = 'taquicardia' | 'normal' | 'bradicardia';

/** Lo que el trazado muestra: el simulador de A01 lo usa como respuesta correcta. */
export interface Caracteristicas {
  fc: CategoriaFc | null;
  qrs: 'angosto' | 'ancho' | null;
  regularidad: 'regular' | 'irregular' | null;
  ondasP: 'una-por-qrs' | 'mas-que-qrs' | 'no-visibles' | null;
}

export interface PresetRitmo {
  nombre: string;
  /** Texto alternativo: describe el dibujo, no hace afirmaciones clínicas. */
  descripcion: string;
  caracteristicas: Caracteristicas;
  latidos: (duracionMs: number, rng: () => number) => Latido[];
  linea: (rng: () => number) => (t: number) => number;
}

const ANGOSTO: Morfologia = {
  prMs: 160, pMs: 100, pMv: 0.15,
  qrsMs: 90, qMv: 0.1, rMv: 1.2, sMv: 0.25, forma: 'angosto',
  stMv: 0, qtMs: 380, tMs: 150, tMv: 0.3,
};
const TV: Morfologia = { ...ANGOSTO, prMs: null, forma: 'ancho', qrsMs: 160, qMv: 0, rMv: 1.5, sMv: 0.3, qtMs: 340, tMs: 160, tMv: -0.45 };

const plana = () => () => 0;
const seno = (f: number, t: number, fase = 0) => Math.sin(2 * Math.PI * f * (t / 1000) + fase);

/** Ondas f: 6 componentes de 4 a 9 Hz que se suman y cambian de amplitud, sin ningún patrón que se repita. */
function lineaFibrilatoria(rng: () => number) {
  const comp = [0, 1, 2, 3, 4, 5].map(() => ({ f: entre(rng, 4, 9), a: entre(rng, 0.02, 0.05), fase: entre(rng, 0, 2 * Math.PI) }));
  const mod = { f: entre(rng, 0.3, 0.7), fase: entre(rng, 0, 2 * Math.PI) };
  return (t: number) => (0.75 + 0.25 * seno(mod.f, t, mod.fase)) * comp.reduce((s, c) => s + c.a * seno(c.f, t, c.fase), 0);
}

/** Serrucho de aleteo: ciclo auricular de 200 ms (300 por minuto), negativo en DII. */
function lineaAleteo() {
  return (t: number) => {
    const f = (t % 200) / 200;
    return f < 0.8 ? 0.1 - 0.35 * (f / 0.8) : -0.25 + 0.35 * ((f - 0.8) / 0.2);
  };
}

function lineaFv(rng: () => number) {
  const comp = [0, 1, 2, 3].map(() => ({ f: entre(rng, 3.5, 7), a: entre(rng, 0.15, 0.4), fase: entre(rng, 0, 2 * Math.PI) }));
  const modulacion = entre(rng, 0.2, 0.4);
  return (t: number) => (0.6 + 0.4 * seno(modulacion, t)) * comp.reduce((s, c) => s + c.a * seno(c.f, t, c.fase), 0);
}

const lineaAsistolia = () => (t: number) => 0.02 * seno(1000 / 1700, t);

/**
 * Ruido de movimiento entre 1,5 y 4,5 s (rampa de 150 ms al entrar y al salir): irregular, de 8 a 15 Hz,
 * con ráfagas de amplitud al azar y como mucho ~0,6 mV de pico, para que el QRS agudo de 1,2 mV
 * siga viéndose marchando a 800 ms por encima del ruido.
 */
function lineaArtefacto(rng: () => number) {
  const comp = [0, 1, 2, 3, 4].map(() => ({ f: entre(rng, 8, 15), a: entre(rng, 0.06, 0.11), fase: entre(rng, 0, 2 * Math.PI) }));
  const rafagas = [0, 1].map(() => ({ f: entre(rng, 0.7, 1.6), fase: entre(rng, 0, 2 * Math.PI) }));
  return (t: number) => {
    if (t < 1500 || t > 4500) return 0;
    const rampa = Math.min(1, (t - 1500) / 150, (4500 - t) / 150);
    const rafaga = 0.65 + 0.35 * seno(rafagas[0].f, t, rafagas[0].fase) * seno(rafagas[1].f, t, rafagas[1].fase);
    return rampa * rafaga * comp.reduce((s, c) => s + c.a * seno(c.f, t, c.fase), 0);
  };
}

const sinusales = (rr: number, m: Morfologia) => (d: number) => latidosRegulares(d, rr, m);

export const PRESETS: Record<RitmoId, PresetRitmo> = {
  sinusal: {
    nombre: 'Ritmo sinusal',
    descripcion: 'Tira dibujada: ritmo regular, una onda P antes de cada QRS, QRS estrecho.',
    caracteristicas: { fc: 'normal', qrs: 'angosto', regularidad: 'regular', ondasP: 'una-por-qrs' },
    latidos: sinusales(800, ANGOSTO),
    linea: plana,
  },
  'taquicardia-sinusal': {
    nombre: 'Taquicardia sinusal',
    descripcion: 'Tira dibujada: ritmo regular y rápido, una onda P antes de cada QRS, QRS estrecho.',
    caracteristicas: { fc: 'taquicardia', qrs: 'angosto', regularidad: 'regular', ondasP: 'una-por-qrs' },
    latidos: sinusales(500, { ...ANGOSTO, prMs: 140, qtMs: 320, tMs: 130 }),
    linea: plana,
  },
  'bradicardia-sinusal': {
    nombre: 'Bradicardia sinusal',
    descripcion: 'Tira dibujada: ritmo regular y lento, una onda P antes de cada QRS, QRS estrecho.',
    caracteristicas: { fc: 'bradicardia', qrs: 'angosto', regularidad: 'regular', ondasP: 'una-por-qrs' },
    latidos: sinusales(60000 / 45, { ...ANGOSTO, prMs: 180, qtMs: 440, tMs: 160 }),
    linea: plana,
  },
  fa: {
    nombre: 'Fibrilación auricular',
    descripcion: 'Tira dibujada: ritmo irregular, sin ondas P, línea de base que ondula, QRS estrecho.',
    caracteristicas: { fc: 'taquicardia', qrs: 'angosto', regularidad: 'irregular', ondasP: 'no-visibles' },
    latidos: (d, rng) => latidosIrregulares(d, 330, 620, rng, { ...ANGOSTO, prMs: null, qtMs: 340, tMs: 130, tMv: 0.25 }),
    linea: lineaFibrilatoria,
  },
  'aleteo-2-1': {
    nombre: 'Aleteo auricular 2:1',
    descripcion: 'Tira dibujada: ritmo regular, ondas auriculares en serrucho, dos por cada QRS, QRS estrecho.',
    caracteristicas: { fc: 'taquicardia', qrs: 'angosto', regularidad: 'regular', ondasP: 'mas-que-qrs' },
    latidos: sinusales(400, { ...ANGOSTO, prMs: null, qtMs: 300, tMs: 110, tMv: 0.2 }),
    linea: lineaAleteo,
  },
  trnav: {
    nombre: 'TRNAV (taquicardia por reentrada nodal)',
    descripcion: 'Tira dibujada: ritmo regular y rápido, sin ondas P visibles, QRS estrecho.',
    caracteristicas: { fc: 'taquicardia', qrs: 'angosto', regularidad: 'regular', ondasP: 'no-visibles' },
    latidos: sinusales(60000 / 180, { ...ANGOSTO, prMs: null, qrsMs: 80, qtMs: 260, tMs: 100 }),
    linea: plana,
  },
  'tv-monomorfa': {
    nombre: 'TV monomorfa',
    descripcion: 'Tira dibujada: ritmo regular y rápido, QRS ancho, todos iguales, sin ondas P visibles.',
    caracteristicas: { fc: 'taquicardia', qrs: 'ancho', regularidad: 'regular', ondasP: 'no-visibles' },
    latidos: sinusales(60000 / 170, TV),
    linea: plana,
  },
  'fa-preexcitada': {
    nombre: 'FA preexcitada',
    descripcion: 'Tira dibujada: ritmo irregular y muy rápido, QRS ancho de ancho y altura variables, sin ondas P.',
    caracteristicas: { fc: 'taquicardia', qrs: 'ancho', regularidad: 'irregular', ondasP: 'no-visibles' },
    latidos: (d, rng) =>
      latidosIrregulares(d, 200, 330, rng, { ...TV, tMs: 90, tMv: -0.3 }, (m, r) => {
        const qrsMs = entre(r, 120, 180);
        return { ...m, qrsMs, qtMs: qrsMs + 110, rMv: entre(r, 1, 1.8) };
      }),
    linea: lineaFibrilatoria,
  },
  torsades: {
    nombre: 'TV polimorfa (torsades de pointes)',
    descripcion:
      'Tira dibujada: QRS ancho, muy rápido e irregular, cuya altura crece, decrece y cambia de sentido alrededor de la línea de base.',
    caracteristicas: { fc: 'taquicardia', qrs: 'ancho', regularidad: 'irregular', ondasP: 'no-visibles' },
    // Cada latido llena su ciclo: un lóbulo QRS y una T de signo opuesto, sin línea plana entre medio,
    // con la amplitud que crece, decrece y cambia de sentido (el "giro" de las puntas).
    latidos: (d, rng) => {
      const base = latidosIrregulares(d, 200, 300, rng, { ...TV, qrsMs: 140, qtMs: 280, tMs: 120, tMv: -0.3 });
      return base.map((l, i) => {
        const rr = i + 1 < base.length ? base[i + 1].inicioQrs - l.inicioQrs : 250;
        const giro = Math.cos((2 * Math.PI * l.inicioQrs) / 2400);
        const qrsMs = Math.max(120, Math.round(0.55 * rr));
        const tMs = rr - qrsMs - 8;
        return { ...l, qrsMs, qtMs: qrsMs + tMs + 4, tMs, rMv: 1.5 * giro, sMv: 0.15 * giro, tMv: -0.9 * giro };
      });
    },
    linea: plana,
  },
  fv: {
    nombre: 'Fibrilación ventricular',
    descripcion: 'Tira dibujada: ondulación caótica sin QRS reconocibles.',
    caracteristicas: { fc: null, qrs: null, regularidad: null, ondasP: null },
    latidos: () => [],
    linea: lineaFv,
  },
  asistolia: {
    nombre: 'Asistolia',
    descripcion: 'Tira dibujada: línea casi plana, sin QRS.',
    caracteristicas: { fc: null, qrs: null, regularidad: null, ondasP: null },
    latidos: () => [],
    linea: lineaAsistolia,
  },
  'artefacto-tv': {
    nombre: 'Artefacto de movimiento que imita una TV',
    descripcion:
      'Tira dibujada: ritmo regular con QRS estrecho; en el medio, un tramo de ruido grande por movimiento que parece una taquicardia ancha, y a través del ruido se ven los QRS normales marchando.',
    caracteristicas: { fc: 'normal', qrs: 'angosto', regularidad: 'regular', ondasP: 'una-por-qrs' },
    latidos: sinusales(800, ANGOSTO),
    linea: lineaArtefacto,
  },
};

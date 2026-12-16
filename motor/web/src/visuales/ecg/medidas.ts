import type { Tira } from './generador';
import { msAMm, mvAMm } from './papel';

export interface Medida {
  etiqueta: 'PR' | 'QRS' | 'RR';
  desdeMs: number;
  hastaMs: number;
  valorMs: number;
}

export function intervalosRr(tira: Tira): number[] {
  return tira.latidos.slice(1).map((l, i) => l.inicioQrs - tira.latidos[i].inicioQrs);
}

export function fcPromedio(tira: Tira): number | null {
  const rr = intervalosRr(tira);
  if (!rr.length) return null;
  return Math.round(60000 / (rr.reduce((a, b) => a + b, 0) / rr.length));
}

export function coeficienteVariacionRr(tira: Tira): number | null {
  const rr = intervalosRr(tira);
  if (rr.length < 2) return null;
  const media = rr.reduce((a, b) => a + b, 0) / rr.length;
  const varianza = rr.reduce((s, x) => s + (x - media) ** 2, 0) / rr.length;
  return Math.sqrt(varianza) / media;
}

/** PR (si hay P), QRS y RR del primer latido. */
export function medidasCalibre(tira: Tira): Medida[] {
  if (tira.latidos.length < 2) return [];
  const [l, siguiente] = tira.latidos;
  const out: Medida[] = [];
  if (l.inicioP !== null) {
    out.push({ etiqueta: 'PR', desdeMs: l.inicioP, hastaMs: l.inicioQrs, valorMs: Math.round(l.inicioQrs - l.inicioP) });
  }
  out.push({ etiqueta: 'QRS', desdeMs: l.inicioQrs, hastaMs: l.inicioQrs + l.qrsMs, valorMs: Math.round(l.qrsMs) });
  out.push({ etiqueta: 'RR', desdeMs: l.inicioQrs, hastaMs: siguiente.inicioQrs, valorMs: Math.round(siguiente.inicioQrs - l.inicioQrs) });
  return out;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Puntos "x,y" en mm para un <polyline>; y crece hacia abajo, con la línea de base en baseMm. */
export function puntosSvg(tira: Tira, baseMm: number): string {
  return tira.valores.map((v, i) => `${r2(msAMm(i * tira.dtMs))},${r2(baseMm - mvAMm(v))}`).join(' ');
}

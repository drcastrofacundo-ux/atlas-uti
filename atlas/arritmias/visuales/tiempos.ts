import type { Latido } from '@motor/visuales/ecg/latido';

export type FasePa = 0 | 1 | 2 | 3 | 4;

/** Fase del potencial de acción ventricular: la 0 arranca con el QRS y la 3 termina con el final de la T. */
export function faseEn(t: number, l: Latido): FasePa {
  const d = t - l.inicioQrs;
  if (d < 0 || d >= l.qtMs) return 4;
  if (d < 10) return 0;
  if (d < 30) return 1;
  if (d < l.qtMs - l.tMs) return 2;
  return 3;
}

/** Voltaje de membrana dibujado (mV): reposo -90, pico +20, meseta cerca de 0. */
export function potencialAccion(t: number, l: Latido): number {
  const d = t - l.inicioQrs;
  const inicio3 = l.qtMs - l.tMs;
  switch (faseEn(t, l)) {
    case 4:
      return -90;
    case 0:
      return -90 + 110 * (d / 10);
    case 1:
      return 20 - 15 * ((d - 10) / 20);
    case 2:
      return 5 - 10 * ((d - 30) / (inicio3 - 30));
    case 3:
      return -5 - 85 * ((d - inicio3) / (l.qtMs - inicio3));
  }
}

export const enPeriodoRefractario = (t: number, l: Latido): boolean => faseEn(t, l) !== 4;

export type EtapaConduccion = 'nsa' | 'auriculas' | 'nav-his' | 'ramas-purkinje' | 'reposo';

export function etapaConduccion(t: number, l: Latido): EtapaConduccion {
  const enQrs = t >= l.inicioQrs && t < l.inicioQrs + l.qrsMs;
  if (l.inicioP === null) return enQrs ? 'ramas-purkinje' : 'reposo';
  if (t >= l.inicioP && t < l.inicioP + 20) return 'nsa';
  if (t >= l.inicioP && t < l.inicioP + l.pMs) return 'auriculas';
  if (t >= l.inicioP + l.pMs && t < l.inicioQrs) return 'nav-his';
  return enQrs ? 'ramas-purkinje' : 'reposo';
}

/** Un instante representativo de cada etapa (para los botones "Ver este paso"). */
export function tiempoDeEtapa(etapa: EtapaConduccion, l: Latido): number {
  const p = l.inicioP ?? l.inicioQrs;
  switch (etapa) {
    case 'nsa':
      return p + 10;
    case 'auriculas':
      return p + l.pMs / 2 + 10;
    case 'nav-his':
      return (p + l.pMs + l.inicioQrs) / 2;
    case 'ramas-purkinje':
      return l.inicioQrs + l.qrsMs / 2;
    case 'reposo':
      return l.inicioQrs + l.qtMs + 50;
  }
}

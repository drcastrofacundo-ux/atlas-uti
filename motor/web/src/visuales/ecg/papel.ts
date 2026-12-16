/** Papel de ECG estándar: 25 mm/s y 10 mm/mV. Un cuadrado chico (1 mm) son 40 ms y 0,1 mV. */
export const PAPEL = { mmPorSegundo: 25, mmPorMv: 10, mmChico: 1, mmGrande: 5 } as const;

/** Paso de muestreo del generador, en ms (250 muestras por segundo). */
export const DT_MS = 4;

export const msAMm = (ms: number): number => (ms * PAPEL.mmPorSegundo) / 1000;
export const mvAMm = (mv: number): number => mv * PAPEL.mmPorMv;

import type { EtapaConduccion } from './tiempos';

/**
 * Textos de los visuales de A01. Lo marcado deA01 está copiado textual de A01 §1.1
 * (lo controla src/pruebas-atlas/arritmias-fisiologia.test.tsx). No agregar afirmaciones clínicas acá.
 */
export const TEXTOS_PA = {
  titulo: 'Potencial de acción ventricular y ECG, en el mismo tiempo',
  alt: 'Arriba, el potencial de acción de una célula ventricular; abajo, un latido del ECG en la misma escala de tiempo. La subida brusca coincide con el comienzo del QRS, la vuelta al reposo con el final de la onda T, y la zona sombreada es el período refractario.',
  refractario: 'Período refractario',
  leyenda: [
    { fase: '0', texto: 'entra sodio rápido (la subida brusca del potencial)', deA01: true },
    { fase: '1', texto: 'breve caída al empezar la meseta (descripción del dibujo)', deA01: false },
    { fase: '2', texto: 'una meseta sostenida por la entrada de calcio', deA01: true },
    { fase: '3', texto: 'sale potasio y la célula se repolariza', deA01: true },
    { fase: '4', texto: 'en reposo el interior negativo respecto del exterior', deA01: true },
    { fase: 'Sombreado', texto: 'Mientras dura esa secuencia la célula no puede volver a excitarse', deA01: true },
  ],
} as const;

export interface PasoConduccion {
  etapa: Exclude<EtapaConduccion, 'reposo'>;
  estructura: string;
  queHace: string;
  ecg: string;
}

/** Las cuatro filas de la tabla "El orden normal de la conducción" (A01 §1.1), textuales. */
export const PASOS_CONDUCCION: readonly PasoConduccion[] = [
  { etapa: 'nsa', estructura: 'NSA (aurícula derecha alta)', queHace: 'Marcapasos dominante, el más rápido en reposo', ecg: 'Onda P positiva en DII' },
  { etapa: 'auriculas', estructura: 'Aurículas', queHace: 'Despolarización auricular', ecg: 'Duración de la P' },
  {
    etapa: 'nav-his',
    estructura: 'NAV y haz de His',
    queHace: 'Frena el impulso: protege al ventrículo de frecuencias auriculares muy altas',
    ecg: 'Intervalo PR',
  },
  {
    etapa: 'ramas-purkinje',
    estructura: 'Ramas y red de Purkinje',
    queHace: 'Despolarización ventricular rápida y sincronizada',
    ecg: 'QRS estrecho',
  },
];

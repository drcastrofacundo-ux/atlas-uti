import type { EtapaConduccion } from './tiempos';

/**
 * Textos de los visuales de A01. Lo marcado deA01 está copiado textual de A01 §1.1
 * (lo controla src/pruebas-atlas/arritmias-fisiologia.test.tsx). No agregar afirmaciones clínicas acá.
 */
export const TEXTOS_PA = {
  titulo: 'Potencial de acción ventricular y ECG, en el mismo tiempo',
  alt: 'Arriba, el potencial de acción de una célula ventricular; abajo, un latido del ECG en la misma escala de tiempo. La subida brusca coincide con el comienzo del QRS, la vuelta al reposo con el final de la onda T, y las zonas sombreadas son el período refractario: la oscura, absoluto, y la clara, relativo.',
  absoluto: 'absoluto',
  relativo: 'relativo',
  leyenda: [
    { fase: '0', texto: 'entra sodio rápido (la subida brusca del potencial)', deA01: true },
    { fase: '1', texto: 'breve caída al empezar la meseta (descripción del dibujo)', deA01: false },
    { fase: '2', texto: 'una meseta sostenida por la entrada de calcio', deA01: true },
    { fase: '3', texto: 'sale potasio y la célula se repolariza', deA01: true },
    { fase: '4', texto: 'en reposo el interior negativo respecto del exterior', deA01: true },
    { fase: 'Sombreado oscuro, período refractario absoluto', texto: 'la célula no puede volver a excitarse', deA01: true },
    {
      fase: 'Sombreado claro, período refractario relativo',
      texto:
        'En la parte final de la repolarización (el final de la onda T) la célula está en período refractario relativo: un estímulo lo bastante fuerte puede excitarla, y por eso una extrasístole que cae sobre la T (R sobre T) puede desencadenar una arritmia ventricular.',
      deA01: true,
    },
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

/** Textos de la animación de mecanismos: A01 §1.1, §1.2 y §2.1, textuales. */
export const TEXTOS_MECANISMOS = {
  automatismo: [
    'Un grupo de células se despolariza solo más rápido que el NSA, o células que normalmente no lo hacen empiezan a hacerlo (por isquemia, catecolaminas, hipopotasemia, estiramiento).',
    'Se comporta como un "motor" que acelera y desacelera de forma gradual, no arranca ni se corta de golpe, y la cardioversión eléctrica suele servir poco porque el foco vuelve a disparar.',
  ],
  manda: 'el que más rápido lo hace manda',
  gatillada: {
    comun: 'La célula, después de despolarizarse, tiene oscilaciones de voltaje que pueden alcanzar el umbral y disparar otro latido.',
    temprano:
      'Si aparecen durante la repolarización (pospotenciales tempranos), el contexto típico es el QT prolongado y la bradicardia: de ahí sale la torsades de pointes.',
    tardio:
      'Si aparecen después de la repolarización (pospotenciales tardíos), el contexto típico es la sobrecarga de calcio intracelular, como en la intoxicación digitálica.',
  },
  reentrada: [
    'Un impulso encuentra dos caminos con propiedades distintas, uno se bloquea en un sentido y el otro conduce lento; cuando el impulso vuelve, el tejido ya salió del período refractario y lo vuelve a excitar. Queda dando vueltas.',
    'la distancia que recorre el impulso durante un período refractario',
    'Si esa longitud es más corta que el circuito, queda una "brecha excitable" y la reentrada se mantiene.',
  ],
  rotulosReentrada: {
    bloqueo: 'se bloquea en un sentido',
    lento: 'conduce lento',
  },
} as const;

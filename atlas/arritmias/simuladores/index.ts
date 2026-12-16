import type { ComponenteSimulador } from '@motor/visuales/tipos';
import { SimuladorCincoPreguntas } from './cincoPreguntas/SimuladorCincoPreguntas';

/** Un simulador por módulo con "simulador" en atlas.config.json (lo controla src/visuales/registros.test.ts). */
export const simuladores: Record<string, ComponenteSimulador> = {
  A01: SimuladorCincoPreguntas,
};

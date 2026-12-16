import type { ComponenteVisual } from '@motor/visuales/tipos';
import { PotencialAccion } from './PotencialAccion';
import { Conduccion } from './Conduccion';
import { Mecanismos } from './VisualMecanismos';
import { CincoPreguntas } from './VisualCincoPreguntas';
import './visuales.css';

/** Visuales propios del atlas. Cada id tiene que estar en "visuales" de atlas.config.json (registros.test.ts). */
export const visuales: Record<string, ComponenteVisual> = {
  'potencial-accion': PotencialAccion,
  conduccion: Conduccion,
  mecanismos: Mecanismos,
  'cinco-preguntas': CincoPreguntas,
};

import type { Caracteristicas, RitmoId } from '@motor/visuales/ecg/presets';
import type { IdPregunta } from '../../visuales/cincoPreguntas';

export const ORDEN: readonly IdPregunta[] = ['estado', 'fc', 'qrs', 'regularidad', 'ondasP'];

export type EstadoPaciente = 'sin-pulso' | 'inestable' | 'estable';

export interface RespuestasCaso {
  estado: EstadoPaciente;
  fc?: NonNullable<Caracteristicas['fc']>;
  qrs?: NonNullable<Caracteristicas['qrs']>;
  regularidad?: NonNullable<Caracteristicas['regularidad']>;
  ondasP?: NonNullable<Caracteristicas['ondasP']>;
}

export interface CasoMonitor {
  id: string;
  titulo: string;
  ritmo: RitmoId;
  semilla: number;
  /** Lo que se ve al lado de la cama (de los casos ya escritos en A01). */
  escena: string;
  respuestas: RespuestasCaso;
  resultado: { queEs: string; conducta: string; nuncaHacer: string | null; fuente: string };
}

export const OPCIONES: Record<IdPregunta, ReadonlyArray<{ valor: string; etiqueta: string }>> = {
  estado: [
    { valor: 'sin-pulso', etiqueta: 'Sin pulso' },
    { valor: 'inestable', etiqueta: 'Con pulso, inestable' },
    { valor: 'estable', etiqueta: 'Con pulso y estable' },
  ],
  fc: [
    { valor: 'taquicardia', etiqueta: 'Rápida: taquicardia' },
    { valor: 'normal', etiqueta: 'Ni rápida ni lenta' },
    { valor: 'bradicardia', etiqueta: 'Lenta: bradicardia' },
  ],
  qrs: [
    { valor: 'angosto', etiqueta: 'Estrecho (menos de 120 ms)' },
    { valor: 'ancho', etiqueta: 'Ancho' },
  ],
  regularidad: [
    { valor: 'regular', etiqueta: 'Regular' },
    { valor: 'irregular', etiqueta: 'Irregular' },
  ],
  ondasP: [
    { valor: 'una-por-qrs', etiqueta: 'Una P antes de cada QRS' },
    { valor: 'mas-que-qrs', etiqueta: 'Más ondas auriculares que QRS' },
    { valor: 'no-visibles', etiqueta: 'No se ven ondas P' },
  ],
};

/** Sin pulso o inestable: el caso termina en la pregunta 1 (A01 §1.3). */
export function preguntasDelCaso(caso: CasoMonitor): readonly IdPregunta[] {
  return caso.respuestas.estado === 'estable' ? ORDEN : ['estado'];
}

export function respuestaCorrecta(caso: CasoMonitor, pregunta: IdPregunta): string {
  const r = caso.respuestas[pregunta];
  if (r === undefined) throw new Error(`${caso.id}: falta la respuesta de "${pregunta}"`);
  return r;
}

export interface EstadoSim {
  paso: number;
  fallosEnPaso: number;
  aciertosPrimerIntento: number;
  terminado: boolean;
  ultima: { pregunta: IdPregunta; opcion: string; correcta: boolean } | null;
}

export const iniciar = (): EstadoSim => ({ paso: 0, fallosEnPaso: 0, aciertosPrimerIntento: 0, terminado: false, ultima: null });

export function responder(caso: CasoMonitor, estado: EstadoSim, opcion: string): EstadoSim {
  if (estado.terminado) return estado;
  const preguntas = preguntasDelCaso(caso);
  const pregunta = preguntas[estado.paso];
  const correcta = opcion === respuestaCorrecta(caso, pregunta);
  if (!correcta) return { ...estado, fallosEnPaso: estado.fallosEnPaso + 1, ultima: { pregunta, opcion, correcta } };
  const paso = estado.paso + 1;
  return {
    paso,
    fallosEnPaso: 0,
    aciertosPrimerIntento: estado.aciertosPrimerIntento + (estado.fallosEnPaso === 0 ? 1 : 0),
    terminado: paso >= preguntas.length,
    ultima: { pregunta, opcion, correcta },
  };
}

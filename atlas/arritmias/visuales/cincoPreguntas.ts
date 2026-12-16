export type IdPregunta = 'estado' | 'fc' | 'qrs' | 'regularidad' | 'ondasP';

export interface PreguntaLectura {
  id: IdPregunta;
  numero: number;
  pregunta: string;
  /** Columna "Por qué en ese orden" de la tabla de A01 §1.3, textual. */
  porque: string;
  /** Fragmentos textuales de `porque`, partidos en condición y consecuencia para el diagrama. */
  ramas: ReadonlyArray<{ si: string; entonces: string }>;
}

export const PREGUNTAS: readonly PreguntaLectura[] = [
  {
    id: 'estado',
    numero: 1,
    pregunta: '¿Tiene pulso y está estable?',
    porque:
      'Sin pulso es un paro. Una taquicardia inestable va a cardioversión eléctrica, no a un diagnóstico fino; una bradicardia inestable va a atropina, cronotrópicos o marcapasos (A08)',
    ramas: [
      { si: 'Sin pulso', entonces: 'es un paro' },
      { si: 'Una taquicardia inestable', entonces: 'va a cardioversión eléctrica, no a un diagnóstico fino' },
      { si: 'una bradicardia inestable', entonces: 'va a atropina, cronotrópicos o marcapasos (A08)' },
    ],
  },
  {
    id: 'fc',
    numero: 2,
    pregunta: '¿Qué FC tiene?',
    porque: 'Separa taquicardia y bradicardia, y orienta (una FC fija cerca de 150 hace pensar en flutter 2:1)',
    ramas: [{ si: 'una FC fija cerca de 150', entonces: 'hace pensar en flutter 2:1' }],
  },
  {
    id: 'qrs',
    numero: 3,
    pregunta: '¿El QRS es estrecho o ancho?',
    porque: 'Estrecho (menos de 120 ms): casi siempre supraventricular. Ancho: TV hasta que se demuestre lo contrario',
    ramas: [
      { si: 'Estrecho (menos de 120 ms)', entonces: 'casi siempre supraventricular' },
      { si: 'Ancho', entonces: 'TV hasta que se demuestre lo contrario' },
    ],
  },
  {
    id: 'regularidad',
    numero: 4,
    pregunta: '¿Es regular o irregular?',
    porque:
      'Estrecho e irregular sugiere FA; ancho e irregular suele ser una FA con bloqueo de rama, pero obliga a descartar FA preexcitada y TV polimorfa',
    ramas: [
      { si: 'Estrecho e irregular', entonces: 'sugiere FA' },
      { si: 'ancho e irregular', entonces: 'suele ser una FA con bloqueo de rama, pero obliga a descartar FA preexcitada y TV polimorfa' },
    ],
  },
  {
    id: 'ondasP',
    numero: 5,
    pregunta: '¿Qué relación hay entre P y QRS?',
    porque: 'Más P que QRS, P después del QRS, o P disociadas (disociación auriculoventricular, muy a favor de TV)',
    ramas: [{ si: 'P disociadas', entonces: 'disociación auriculoventricular, muy a favor de TV' }],
  },
];

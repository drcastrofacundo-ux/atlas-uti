import type { CasoMonitor } from './logica';

/**
 * Casos del simulador. Todo el texto clínico sale de A01 (las secciones van en "fuente")
 * y solo cita PMID que ya están en A01: lo controla src/pruebas-atlas/arritmias-simulador.test.tsx.
 */
export const CASOS: readonly CasoMonitor[] = [
  {
    id: 'tv-infarto',
    titulo: 'Palpitaciones con infarto previo',
    ritmo: 'tv-monomorfa',
    semilla: 1,
    escena: 'Varón de 68 años con infarto anterior antiguo, con palpitaciones. Presión 115/70 mmHg, lúcido.',
    respuestas: { estado: 'estable', fc: 'taquicardia', qrs: 'ancho', regularidad: 'regular', ondasP: 'no-visibles' },
    resultado: {
      queEs:
        'Taquicardia regular de QRS ancho en un paciente con infarto previo: se trata como TV. La estabilidad no la descarta: una TV puede tolerarse bien un tiempo (Morady 1985, PMID 4057488).',
      conducta: 'Tratarla como TV. Si el paciente se vuelve inestable, cardioversión eléctrica sincronizada.',
      nuncaHacer:
        'Nunca verapamilo en una taquicardia de QRS ancho de origen incierto: en TV mal diagnosticadas produjo deterioro hemodinámico en 13 de 13 episodios (Stewart 1986, PMID 3706928) y colapso que necesitó cardioversión en el 44% de otra serie (Buxton 1987, PMID 3578051).',
      fuente: 'A01 §1.3, §1.4, §1.5, §2.3 y caso 1 de §5.2',
    },
  },
  {
    id: 'fa-preexcitada',
    titulo: 'Taquicardia ancha e irregular en un joven',
    ritmo: 'fa-preexcitada',
    semilla: 2,
    escena:
      'Paciente joven con una taquicardia de QRS ancho, irregular, a unos 230 por minuto, con complejos de morfología cambiante. Lúcido y con presión conservada.',
    respuestas: { estado: 'estable', fc: 'taquicardia', qrs: 'ancho', regularidad: 'irregular', ondasP: 'no-visibles' },
    resultado: {
      queEs:
        'Ancha, irregular y con morfología cambiante: el patrón de una FA preexcitada. Ancho e irregular obliga a descartar FA preexcitada y TV polimorfa.',
      conducta:
        'Con estabilidad, la guía propone procainamida o ibutilida intravenosas como alternativa a la cardioversión eléctrica; con inestabilidad, cardioversión eléctrica sincronizada inmediata (Joglar 2023, PMID 38033089).',
      nuncaHacer:
        'Nunca bloqueantes del NAV en una taquicardia ancha e irregular que puede ser una FA preexcitada: verapamilo, diltiazem, amiodarona, digoxina, adenosina y betabloqueantes están contraindicados (Joglar 2023, PMID 38033089). El verapamilo aceleró la respuesta ventricular en la FA preexcitada (Gulamhusein 1982, PMID 7053894).',
      fuente: 'A01 §1.3, §1.4, §1.5 y pregunta 4 de §5.1',
    },
  },
  {
    id: 'artefacto',
    titulo: 'La alarma de TV durante la higiene',
    ritmo: 'artefacto-tv',
    semilla: 3,
    escena:
      'Tercer día de un posoperatorio en terapia intensiva. Suena la alarma de TV durante la higiene. La curva de saturación y la presión invasiva siguen igual.',
    respuestas: { estado: 'estable', fc: 'normal', qrs: 'angosto', regularidad: 'regular', ondasP: 'una-por-qrs' },
    resultado: {
      queEs:
        'Artefacto: a través del ruido se ven QRS normales marchando a la frecuencia previa, y la onda de pulso no cambió. Los artefactos imitan TV (Barake 2014, PMID 24786818).',
      conducta:
        'Antes de cardiovertir o cargar antiarrítmicos: pulso, presión, saturación con buena curva y, si hay dudas, un ECG de 12 derivaciones.',
      nuncaHacer:
        'Nunca tratar el trazado del monitor sin mirar al paciente. En terapia intensiva la mayoría de las TV verdaderas registradas por el monitor no requirieron ninguna acción (Pelter 2020, PMID 32102049).',
      fuente: 'A01 §1.5, §2.4 y caso 2 de §5.2',
    },
  },
  {
    id: 'fa-inestable',
    titulo: 'Irregular e hipotenso',
    ritmo: 'fa',
    semilla: 4,
    escena: 'Taquicardia irregular en el monitor. Hipotenso, con mala perfusión y somnoliento.',
    respuestas: { estado: 'inestable' },
    resultado: {
      queEs:
        'El monitor muestra una taquicardia irregular, compatible con FA. Una arritmia que produce hipotensión con mala perfusión y deterioro del sensorio es inestable: una taquicardia inestable va a cardioversión eléctrica, no a un diagnóstico fino.',
      conducta:
        'En la FA con inestabilidad hemodinámica atribuible a la arritmia, cardioversión eléctrica sincronizada inmediata (Joglar 2023, PMID 38033089).',
      nuncaHacer: null,
      fuente: 'A01 §1.3 y §1.4',
    },
  },
  {
    id: 'aleteo',
    titulo: 'FC fija cerca de 150',
    ritmo: 'aleteo-2-1',
    semilla: 5,
    escena: 'Palpitaciones. Presión normal, lúcido.',
    respuestas: { estado: 'estable', fc: 'taquicardia', qrs: 'angosto', regularidad: 'regular', ondasP: 'mas-que-qrs' },
    resultado: {
      queEs:
        'Taquicardia regular de QRS estrecho, con una FC fija cerca de 150 y más ondas auriculares que QRS: hace pensar en flutter 2:1.',
      conducta: 'QRS estrecho: casi siempre supraventricular. El manejo del flutter se desarrolla en A03 (en preparación).',
      nuncaHacer: null,
      fuente: 'A01 §1.3',
    },
  },
  {
    id: 'trnav',
    titulo: 'Palpitaciones que empezaron de golpe',
    ritmo: 'trnav',
    semilla: 6,
    escena: 'Mujer joven con palpitaciones que empezaron de golpe. Presión normal, lúcida.',
    respuestas: { estado: 'estable', fc: 'taquicardia', qrs: 'angosto', regularidad: 'regular', ondasP: 'no-visibles' },
    resultado: {
      queEs:
        'Taquicardia regular de QRS estrecho sin P visibles: casi siempre supraventricular. Que arranque de golpe orienta a reentrada, el mecanismo de la taquicardia por reentrada nodal.',
      conducta: 'El manejo de las taquicardias de QRS estrecho se desarrolla en A02 (en preparación).',
      nuncaHacer: null,
      fuente: 'A01 §1.2 y §1.3',
    },
  },
  {
    id: 'fv',
    titulo: 'No responde y no tiene pulso',
    ritmo: 'fv',
    semilla: 7,
    escena: 'Suena la alarma. El paciente no responde y no tiene pulso.',
    respuestas: { estado: 'sin-pulso' },
    resultado: {
      queEs: 'El monitor muestra una fibrilación ventricular (FV) y el paciente no tiene pulso: sin pulso es un paro.',
      conducta:
        'Sin pulso y con este trazado (FV): no se sincroniza, es desfibrilación (§2.3). El paro, incluidos los ritmos no desfibrilables, se desarrolla en A09 (en preparación).',
      nuncaHacer: null,
      fuente: 'A01 §1.3 y §2.3',
    },
  },
  {
    id: 'bradi-inestable',
    titulo: 'Bradicardia con mala perfusión',
    ritmo: 'bradicardia-sinusal',
    semilla: 8,
    escena: 'Bradicardia en el monitor. Hipotenso, con mala perfusión y deterioro del sensorio.',
    respuestas: { estado: 'inestable' },
    resultado: {
      queEs: 'Bradicardia que produce hipotensión con mala perfusión y deterioro del sensorio: es inestable.',
      conducta: 'Una bradicardia inestable va a atropina, cronotrópicos o marcapasos; se desarrolla en A08 (en preparación).',
      nuncaHacer: null,
      fuente: 'A01 §1.3 y §1.4',
    },
  },
];

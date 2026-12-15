import type { EntradaGlosario } from '../../motor/web/src/data/glosario';

/**
 * Glosario del atlas de arritmias. Cuatro campos obligatorios por entrada
 * (sigla, expansion, que, porque); `fuente` solo cuando un número o umbral
 * sale de un trabajo concreto.
 */
export const GLOSARIO: Record<string, EntradaGlosario> = {
  // ---------- Registro y frecuencia ----------
  ECG: {
    sigla: 'ECG',
    expansion: 'Electrocardiograma',
    que: 'Registro de la actividad eléctrica del corazón desde la superficie del cuerpo, en 12 derivaciones o en una tira de ritmo.',
    porque: 'Es la herramienta que define el diagnóstico de una arritmia: el monitor alarma, el ECG de 12 derivaciones confirma.',
  },
  FC: {
    sigla: 'FC',
    expansion: 'Frecuencia cardíaca',
    que: 'Latidos ventriculares por minuto.',
    porque: 'Separa taquicardia de bradicardia y orienta el diagnóstico (por ejemplo, una FC fija cerca de 150 hace pensar en flutter 2:1).',
  },
  DII: {
    sigla: 'DII',
    expansion: 'Derivación II (segunda derivación de los miembros)',
    que: 'Derivación que mira el corazón desde el brazo derecho hacia la pierna izquierda, paralela al eje normal de activación auricular.',
    porque: 'Es donde mejor se ve la onda P sinusal y la que suele usar el monitor; el tiempo al pico de R en DII es uno de los criterios de TV.',
  },
  aVR: {
    sigla: 'aVR',
    expansion: 'augmented Vector Right (derivación aumentada del brazo derecho)',
    que: 'Derivación que mira el corazón desde el hombro derecho; normalmente el QRS es negativo.',
    porque: 'Una onda R inicial en aVR sugiere que la activación ventricular empieza lejos del sistema de conducción: es la base del algoritmo de Vereckei para QRS ancho.',
  },

  // ---------- Sistema de conducción ----------
  NSA: {
    sigla: 'NSA',
    expansion: 'Nodo sinoauricular (nodo sinusal)',
    que: 'Grupo de células automáticas en la aurícula derecha alta que marca el ritmo normal.',
    porque: 'Es el marcapasos dominante porque es el que se despolariza solo más rápido; cuando falla o otro foco lo supera, aparece una arritmia.',
  },
  NAV: {
    sigla: 'NAV',
    expansion: 'Nodo auriculoventricular',
    que: 'Estructura que conecta aurículas y ventrículos y retrasa el paso del impulso.',
    porque: 'Funciona como filtro que protege al ventrículo de frecuencias auriculares altas; los fármacos que lo bloquean son útiles en la FA común y peligrosos en la FA preexcitada.',
  },

  // ---------- Intervalos ----------
  PR: {
    sigla: 'PR',
    expansion: 'Intervalo PR',
    que: 'Tiempo desde el comienzo de la onda P hasta el comienzo del QRS.',
    porque: 'Refleja sobre todo el retraso en el NAV: largo en los bloqueos, corto en la preexcitación.',
  },
  QRS: {
    sigla: 'QRS',
    expansion: 'Complejo QRS',
    que: 'Deflexión del ECG que representa la despolarización de los ventrículos.',
    porque: 'Su ancho es la bisagra de la lectura: estrecho (menos de 120 ms) indica activación por His-Purkinje; ancho obliga a pensar en TV primero.',
  },
  QT: {
    sigla: 'QT',
    expansion: 'Intervalo QT',
    que: 'Tiempo desde el comienzo del QRS hasta el final de la onda T: despolarización más repolarización ventricular.',
    porque: 'Un QT prolongado favorece los pospotenciales tempranos, que son el gatillo de la torsades de pointes.',
  },
  QTc: {
    sigla: 'QTc',
    expansion: 'Intervalo QT corregido por la frecuencia cardíaca',
    que: 'QT ajustado a la FC con una fórmula, porque el QT se acorta cuando la FC sube.',
    porque: 'Permite comparar el QT entre trazados con distinta FC y decidir si un fármaco que lo prolonga es seguro.',
  },

  // ---------- Arritmias ----------
  TSV: {
    sigla: 'TSV',
    expansion: 'Taquicardia supraventricular',
    que: 'Taquicardia que se origina o necesita estructuras por encima de la bifurcación del haz de His (aurícula o NAV).',
    porque: 'Suele dar QRS estrecho; con bloqueo de rama o preexcitación da QRS ancho y se confunde con TV.',
  },
  TV: {
    sigla: 'TV',
    expansion: 'Taquicardia ventricular',
    que: 'Taquicardia que nace en el miocardio ventricular o en el sistema de Purkinje, casi siempre con QRS ancho.',
    porque: 'Es el diagnóstico por defecto ante un QRS ancho regular, sobre todo con cardiopatía estructural; tratarla como TSV (por ejemplo con verapamilo) puede producir colapso.',
  },
  FA: {
    sigla: 'FA',
    expansion: 'Fibrilación auricular',
    que: 'Actividad auricular desorganizada sin ondas P, con respuesta ventricular irregular.',
    porque: 'Es la arritmia sostenida más frecuente; cuando conduce por una vía accesoria (FA preexcitada) da QRS ancho e irregular y contraindica bloquear el NAV.',
  },
  FV: {
    sigla: 'FV',
    expansion: 'Fibrilación ventricular',
    que: 'Actividad eléctrica ventricular caótica, sin QRS identificables y sin gasto cardíaco.',
    porque: 'Es un paro cardíaco: se trata primero con desfibrilación; los fármacos son complemento, nunca reemplazo.',
  },
  WPW: {
    sigla: 'WPW',
    expansion: 'Wolff-Parkinson-White (síndrome)',
    que: 'Preexcitación ventricular por una vía accesoria entre aurícula y ventrículo, con taquicardias asociadas.',
    porque: 'Cambia la conducta: en la FA preexcitada los bloqueantes del NAV pueden precipitar FV.',
  },
};

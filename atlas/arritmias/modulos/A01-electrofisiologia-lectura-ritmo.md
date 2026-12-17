---
id: A01
titulo: "Electrofisiología y lectura del ritmo"
subtitulo: "Del potencial de acción a las cinco preguntas frente al monitor: mecanismos, inestabilidad, QRS ancho y lo que nunca se hace"
ultima_actualizacion: 2026-12-15
palabras_clave:
  - potencial de acción
  - sistema de conducción
  - automatismo
  - reentrada
  - actividad gatillada
  - lectura del ECG
  - QRS ancho
  - algoritmo de Brugada
  - algoritmo de aVR
  - VT score
  - verapamilo
  - preexcitación
  - artefacto
---

# A01 — Electrofisiología y lectura del ritmo

## 1. Capa Base — Lo esencial para no equivocarse

### 1.1 El latido, en cuatro pasos

Cada célula del miocardio tiene en reposo el interior negativo respecto del exterior. Cuando se despolariza, entra sodio rápido (la subida brusca del potencial), después hay una meseta sostenida por la entrada de calcio, y finalmente sale potasio y la célula se repolariza. Durante casi toda esa secuencia la célula no puede volver a excitarse: está en **período refractario**. Esa propiedad es la que normalmente impide que un impulso dé vueltas en círculo. En la parte final de la repolarización (el final de la onda T) la célula está en período refractario relativo: un estímulo lo bastante fuerte puede excitarla, y por eso una extrasístole que cae sobre la T (R sobre T) puede desencadenar una arritmia ventricular. (Qu 2022, PMID 35364332, `[pendiente]`)

```visual
{ "tipo": "potencial-accion" }
```

Algunas células no tienen un reposo estable: se despolarizan solas, de a poco, hasta llegar al umbral. Eso es el **automatismo**, y el que más rápido lo hace manda.

El orden normal de la conducción:

| Paso | Estructura | Qué hace | Qué ves en el ECG |
|---|---|---|---|
| 1 | NSA (aurícula derecha alta) | Marcapasos dominante, el más rápido en reposo | Onda P positiva en DII |
| 2 | Aurículas | Despolarización auricular | Duración de la P |
| 3 | NAV y haz de His | Frena el impulso: protege al ventrículo de frecuencias auriculares muy altas | Intervalo PR |
| 4 | Ramas y red de Purkinje | Despolarización ventricular rápida y sincronizada | QRS estrecho |

```visual
{ "tipo": "conduccion" }
```

```visual
{ "tipo": "ecg", "ritmo": "sinusal", "calibres": true, "titulo": "Ritmo sinusal: PR, QRS y RR medidos sobre el papel" }
```

> [!PERLA]
> Dos ideas que vas a usar todo el tiempo: el **NAV es un filtro** (por eso una FA no lleva al ventrículo a 400 por minuto), y un **QRS estrecho** significa que el ventrículo se activó por el sistema de His-Purkinje. Un QRS ancho significa que no: o el impulso nace en el ventrículo, o baja por una rama bloqueada, o entra por una vía accesoria.

### 1.2 Los tres mecanismos de arritmia

Una revisión clásica los resume en tres: automatismo, actividad gatillada y reentrada; y reconoce que a veces distinguirlos al lado de la cama no es posible sin un estudio electrofisiológico (Gaztañaga 2012, PMID 22192903).

```visual
{ "tipo": "mecanismos" }
```

**Automatismo.** Un grupo de células se despolariza solo más rápido que el NSA, o células que normalmente no lo hacen empiezan a hacerlo (por isquemia, catecolaminas, hipopotasemia, estiramiento). Se comporta como un "motor" que acelera y desacelera de forma gradual, no arranca ni se corta de golpe, y la cardioversión eléctrica suele servir poco porque el foco vuelve a disparar. Pensá en la taquicardia auricular del paciente con noradrenalina en dosis altas.

**Actividad gatillada.** La célula, después de despolarizarse, tiene oscilaciones de voltaje que pueden alcanzar el umbral y disparar otro latido. Si aparecen durante la repolarización (pospotenciales tempranos), el contexto típico es el QT prolongado y la bradicardia: de ahí sale la torsades de pointes. Si aparecen después de la repolarización (pospotenciales tardíos), el contexto típico es la sobrecarga de calcio intracelular, como en la intoxicación digitálica.

**Reentrada.** Un impulso encuentra dos caminos con propiedades distintas, uno se bloquea en un sentido y el otro conduce lento; cuando el impulso vuelve, el tejido ya salió del período refractario y lo vuelve a excitar. Queda dando vueltas. Arranca y termina de golpe, puede iniciarse y cortarse con un estímulo, y responde bien a la cardioversión eléctrica. Es el mecanismo de la taquicardia por reentrada nodal, del flutter típico y de la mayoría de las TV monomorfas sobre cicatriz.

### 1.3 La lectura en cinco preguntas

Frente a una taquicardia o una bradicardia en el monitor, el orden importa más que la memoria:

| # | Pregunta | Por qué en ese orden |
|---|---|---|
| 1 | ¿Tiene pulso y está estable? | Sin pulso es un paro. Una taquicardia inestable va a cardioversión eléctrica, no a un diagnóstico fino; una bradicardia inestable va a atropina, cronotrópicos o marcapasos (A08) |
| 2 | ¿Qué FC tiene? | Separa taquicardia y bradicardia, y orienta (una FC fija cerca de 150 hace pensar en flutter 2:1) |
| 3 | ¿El QRS es estrecho o ancho? | Estrecho (menos de 120 ms): casi siempre supraventricular. Ancho: TV hasta que se demuestre lo contrario |
| 4 | ¿Es regular o irregular? | Estrecho e irregular sugiere FA; ancho e irregular suele ser una FA con bloqueo de rama, pero obliga a descartar FA preexcitada y TV polimorfa |
| 5 | ¿Qué relación hay entre P y QRS? | Más P que QRS, P después del QRS, o P disociadas (disociación auriculoventricular, muy a favor de TV) |

```visual
{ "tipo": "cinco-preguntas" }
```

```visual
{ "tipo": "ecg", "ritmo": "aleteo-2-1", "titulo": "Una FC fija cerca de 150 hace pensar en flutter 2:1" }
```

```visual
{ "tipo": "ecg", "ritmo": "fa", "titulo": "Estrecho e irregular sugiere FA" }
```

```visual
{ "tipo": "ecg", "ritmo": "tv-monomorfa", "calibres": true, "titulo": "Ancho: TV hasta que se demuestre lo contrario" }
```

### 1.4 ¿Qué es "inestable"?

En la práctica, se considera inestable al paciente cuya arritmia le está produciendo hipotensión con mala perfusión, deterioro del sensorio, dolor de pecho isquémico o insuficiencia cardíaca aguda. Es un criterio clínico de uso habitual; las guías lo plantean con matices que este módulo todavía no contrastó contra el texto completo (ESC 2022 de arritmias ventriculares, PMID 36017572; ESC 2019 de TSV, PMID 31504425; ambas `[pendiente]`).

Lo que sí está verificado: en la FA con inestabilidad hemodinámica atribuible a la arritmia, la guía ACC/AHA/ACCP/HRS 2023 indica cardioversión eléctrica sincronizada inmediata como tratamiento de elección, y lo mismo para la FA preexcitada con inestabilidad (Joglar 2023, PMID 38033089).

La trampa clásica es al revés: creer que si el paciente está estable entonces no es TV. En una encuesta a 196 médicos, el 59% dijo que usaba la presión arterial y el estado clínico para diferenciar TV de TSV con bloqueo de rama; los autores remarcan que una TV no necesita producir shock y que la diferencia se hace con el ECG (Morady 1985, PMID 4057488).

### 1.5 Las tres cosas que nunca se hacen

> [!NUNCA]
> **1. Nunca verapamilo en una taquicardia de QRS ancho de origen incierto.** En una serie de 46 episodios de taquicardia de QRS ancho, el 39% de las TV (15 de 38) se interpretaron como TSV; en 13 de esas 15 se dio verapamilo y en las 13 hubo deterioro hemodinámico (Stewart 1986, PMID 3706928). En otra serie, 11 de 25 pacientes con TV sostenida (44%) que recibieron verapamilo intravenoso tuvieron hipotensión grave o pérdida de conciencia y necesitaron cardioversión inmediata, incluso con función ventricular normal (Buxton 1987, PMID 3578051). Usar verapamilo "para ver si es supraventricular" es peligroso.

> [!NUNCA]
> **2. Nunca bloqueantes del NAV en una taquicardia ancha e irregular que puede ser una FA preexcitada.** Si el impulso baja por una vía accesoria, frenar el NAV deja a la vía como única puerta: la frecuencia ventricular sube y puede terminar en FV. Con verapamilo, el intervalo RR más corto entre latidos preexcitados se acortó en un estudio electrofisiológico y dos de ocho pacientes necesitaron cardioversión (Gulamhusein 1982, PMID 7053894); en otra serie, cinco pacientes con WPW hicieron FV o necesitaron cardioversión urgente después del verapamilo (McGovern 1986, PMID 3706931). La guía ACC/AHA 2023 contraindica en la FA preexcitada verapamilo, diltiazem, amiodarona, digoxina, adenosina y betabloqueantes (Joglar 2023, PMID 38033089).

```visual
{ "tipo": "ecg", "ritmo": "fa-preexcitada", "titulo": "Ancha e irregular, con QRS de morfología cambiante: patrón de FA preexcitada" }
```

> [!NUNCA]
> **3. Nunca tratar el trazado del monitor sin mirar al paciente.** Los artefactos (temblor, movimiento, fisioterapia respiratoria, cables) pueden imitar flutter, FA o TV, y reconocerlos evita intervenciones innecesarias en la terapia intensiva (Barake 2014, PMID 24786818). Antes de cardiovertir o cargar antiarrítmicos: pulso, presión, saturación con buena curva y, si hay dudas, un ECG de 12 derivaciones.

```visual
{ "tipo": "ecg", "ritmo": "artefacto-tv", "titulo": "Artefacto que imita una TV: los QRS normales siguen marchando debajo del ruido" }
```

---

## 2. Capa Profundidad R2–R3 y Frontera

### 2.1 Fisiología de la reentrada: el circuito necesita tiempo

Para que una reentrada se sostenga hace falta que el frente de onda nunca alcance tejido todavía refractario. Una forma útil de pensarlo es la **longitud de onda**: la distancia que recorre el impulso durante un período refractario (velocidad de conducción por período refractario). Si esa longitud es más corta que el circuito, queda una "brecha excitable" y la reentrada se mantiene.

De ahí salen tres consecuencias prácticas:

| Factor | Efecto sobre el circuito | Ejemplo clínico |
|---|---|---|
| Conducción lenta | Acorta la longitud de onda y favorece la reentrada | Cicatriz de infarto con fibras viables entre tejido fibroso |
| Período refractario corto | Igual que arriba | Tono adrenérgico alto, algunas alteraciones iónicas |
| Prolongar el período refractario o frenar en el punto débil | Cierra la brecha y corta el circuito | Adenosina en la reentrada que usa el NAV; antiarrítmicos que alargan la refractariedad |

La conducción lenta en la cicatriz es lo que explica que muchas TV monomorfas sean reproducibles, que arranquen con una extrasístole y que respondan a la cardioversión. Esta sección es fisiología de base y no cita un número concreto.

```visual
{ "tipo": "mecanismos", "inicial": "reentrada", "titulo": "Reentrada: el frente de onda y la brecha excitable" }
```

### 2.2 Por qué los algoritmos de QRS ancho fallan en la práctica

Los algoritmos se publicaron con números excelentes y en la validación independiente rinden bastante menos:

| Trabajo | Qué evaluó | Resultado |
|---|---|---|
| Brugada 1991 (PMID 2022022) | 554 taquicardias de QRS ancho (384 TV, 170 TSV), algoritmo de cuatro pasos | Sensibilidad 0,987 y especificidad 0,965 en la serie original |
| Vereckei 2008 (PMID 18180024) | 483 taquicardias de QRS ancho, solo aVR | Exactitud igual a los criterios clásicos y mejor que Brugada en esa serie |
| Jastrzebski 2012 (PMID 22333239) | 260 trazados (159 TV, 101 TSV), comparación independiente de cinco métodos | Exactitud moderada para todos; Brugada 77,5% de exactitud, sensibilidad 89% y especificidad 59,2% |
| Sun 2023, metaanálisis (PMID 37487685) | 14 estudios, 3.966 pacientes | Sensibilidad global 88,9% y especificidad 70,6%; Brugada 90,3% y 64,0%; aVR 90,4% y 60,9%; tiempo al pico de R en DII 78,2% y 88,3% |

Qué dicen los dos algoritmos, en lo que se verificó en los resúmenes:

- **Brugada:** si no hay ningún complejo RS en las precordiales, es muy específico de TV; si hay RS en alguna y el intervalo del inicio de R al fondo de S supera 100 ms, también. Los pasos 3 y 4 (disociación auriculoventricular y criterios morfológicos) están en el original, que este módulo no revisó completo.
- **aVR de Vereckei:** cuatro preguntas en aVR. Onda R inicial; r o q inicial de más de 40 ms; muesca en la rama descendente de un QRS predominantemente negativo; y, si nada de eso está, la relación entre la velocidad de activación inicial y la terminal (vi/vt): si es 1 o menos, TV.

Por qué fallan:

1. **Población.** Las series originales salieron de laboratorios de electrofisiología, con diagnóstico de certeza y trazados de buena calidad. En la guardia el trazado es peor y la probabilidad previa de TV cambia.
2. **El QRS ancho de base.** En pacientes con bloqueo de rama izquierda e insuficiencia cardíaca (portadores de resincronizador), la especificidad de los algoritmos cayó a 33–69%; algunos criterios aislados, como la ausencia de RS en V1–V6 o la R inicial en aVR, mantuvieron 92–99% (Jastrzebski 2012, PMID 21982040).
3. **La preexcitación.** En taquicardias preexcitadas, el algoritmo de Brugada tuvo especificidad de 31% y el de aVR de 11,6%: sobrediagnostican TV (Jastrzebski 2018, PMID 28901670).
4. **Diseño "todo o nada".** Un algoritmo en pasos da un veredicto aunque el trazado sea dudoso. El **VT score** suma puntos por siete rasgos (R inicial en V1, r inicial de más de 40 ms en V1 o V2, S con muesca en V1, R inicial en aVR, tiempo al pico de R en DII de 50 ms o más, ausencia de RS en V1–V6 y disociación auriculoventricular, que vale dos). En 786 trazados, un puntaje de 3 o más tuvo especificidad de 99,6% y estuvo presente en el 66% de las TV (Jastrzebski 2016, PMID 25995387). Con 0 a 2 puntos, los autores recomiendan no forzar el diagnóstico y usar otros datos (Jastrzebski 2017, PMID 28506602).

> [!OJO]
> La lectura para la guardia: los algoritmos ayudan a reconocer una TV con seguridad cuando los criterios son claros, pero un algoritmo "negativo" no te autoriza a tratar como TSV.

### 2.3 TV versus TSV aberrada en el paciente crítico

En la terapia intensiva se suman cosas que no estaban en las series de validación: QRS ancho de base por bloqueo de rama o marcapasos, hiperpotasemia, fármacos que ensanchan el QRS (antiarrítmicos de clase I, tricíclicos), isquemia, catecolaminas. Tres reglas prácticas:

- **La probabilidad previa manda.** En un paciente con cardiopatía estructural o infarto previo, una taquicardia ancha y regular se trata como TV.
- **Compará con un ECG previo.** Si el QRS de la taquicardia es idéntico al de base con bloqueo de rama, la TSV aberrada gana peso. Si cambió, pesa la TV.
- **Antes de cualquier fármaco, descartá lo metabólico y lo tóxico** (potasio, QRS ancho por bloqueo de canales de sodio). Eso se desarrolla en A11.

Si el paciente está inestable, la discusión se termina: cardioversión eléctrica sincronizada. Si la TV es polimorfa o el paciente no tiene pulso, no se sincroniza: es desfibrilación (A06 y A09). Esto es criterio clínico; la recomendación específica para TV de las guías ESC 2022 queda `[pendiente]` de verificar contra el texto completo (PMID 36017572).

```visual
{ "tipo": "ecg", "ritmo": "torsades", "titulo": "TV polimorfa: no se sincroniza" }
```

```visual
{ "tipo": "ecg", "ritmo": "fv", "titulo": "Sin pulso: desfibrilación" }
```

### 2.4 Artefactos del monitor que imitan arritmias

El monitor de la terapia intensiva genera muchas alarmas de TV que no son TV. En una cohorte de 460 pacientes de terapia intensiva, el 11% tuvo al menos una TV verdadera, y de esos pacientes el 80% tuvo solo episodios que no motivaron ninguna acción; las TV que sí requirieron acción duraron mucho más (alrededor de 56 contra 4 segundos) y fueron más rápidas (Pelter 2020, PMID 32102049). Las alarmas de ritmo idioventricular acelerado verdaderas tampoco fueron accionables en otra serie del mismo centro (Suba 2019, PMID 31043402).

Pistas de artefacto (síntesis propia):

| Pista | Qué buscar |
|---|---|
| Hay QRS "escondidos" | Se ven complejos normales marchando a la frecuencia previa a través de la supuesta TV |
| Otra derivación está normal | El ruido aparece en una sola derivación |
| La curva de saturación y la presión invasiva siguen igual | La onda de pulso no se alteró durante el episodio |
| Coincide con movimiento | Temblor, higiene, kinesioterapia, cepillado de dientes, convulsión |

```visual
{ "tipo": "ecg", "ritmo": "artefacto-tv", "animar": true, "titulo": "Monitor: complejos normales marchando a la frecuencia previa a través de la supuesta TV" }
```

Reconocer los artefactos evita intervenciones innecesarias en la terapia intensiva (Barake 2014, PMID 24786818). Hay una serie de pacientes con artefacto interpretado como TV que recibieron procedimientos innecesarios (Knight 1999, PMID 10528037, `[pendiente]` porque el resumen no está disponible en PubMed y el dato no se pudo contrastar).

---

## 3. Mitos vs. Evidencia — Cómo NO sobreinterpretarlo

1. **Mito: "Si está estable, no es TV."**
   - **Realidad:** una TV puede tolerarse bien un tiempo. Más de la mitad de 196 médicos encuestados usaban la presión y el estado clínico para diferenciarla, y los autores remarcan que la TV no necesita producir shock (Morady 1985, PMID 4057488). La estabilidad define la urgencia, no el diagnóstico.
2. **Mito: "Si no estoy seguro de que sea TV, le doy verapamilo y veo qué pasa."**
   - **Realidad:** con verapamilo en TV mal diagnosticadas hubo deterioro hemodinámico en 13 de 13 episodios (Stewart 1986, PMID 3706928) y 44% de colapso que necesitó cardioversión (Buxton 1987, PMID 3578051). La adenosina es otra cosa: en una taquicardia de QRS ancho regular y monomorfa, con el paciente estable, es una opción diagnóstica y terapéutica aceptada (guía ESC 2019 de TSV, PMID 31504425, `[pendiente]`). En una taquicardia ancha e irregular, que puede ser una FA preexcitada, nunca: ahí todos los bloqueantes del NAV, adenosina incluida, están contraindicados (Joglar 2023, PMID 38033089).
3. **Mito: "El algoritmo de Brugada tiene 99% de sensibilidad y 96% de especificidad, así que si da TSV es TSV."**
   - **Realidad:** esos números son de la serie original. Para confiar en un resultado de TSV lo que cuenta es la sensibilidad: en la comparación independiente fue 89% (Jastrzebski 2012, PMID 22333239) y en el metaanálisis 90,3% (Sun 2023, PMID 37487685), o sea que alrededor de 1 de cada 10 TV queda clasificada como TSV. Un algoritmo negativo no autoriza a tratar como TSV. La especificidad baja (59,2% y 64% en esos mismos trabajos; 31% con preexcitación, Jastrzebski 2018, PMID 28901670) es el error contrario: TSV que el algoritmo llama TV.
4. **Mito: "La alarma de TV del monitor es TV."**
   - **Realidad:** los artefactos imitan arritmias, y reconocerlos evita intervenciones innecesarias (Barake 2014, PMID 24786818). Y aun cuando la TV es verdadera, en terapia intensiva la mayoría de las registradas no requirieron ninguna acción; las que sí la requirieron duraron mucho más (alrededor de 56 contra 4 segundos) y fueron más rápidas (Pelter 2020, PMID 32102049). Mirá al paciente y la curva de pulso antes de actuar y, si hay dudas, pedí un ECG de 12 derivaciones.

---

## 4. Especificación del Simulador

- **Nombre:** *Las cinco preguntas frente al monitor* (activo en la pestaña Simulador: recorre las cinco preguntas de la sección 1.3 sobre trazados dibujados, con la devolución de cada paso). La rama de algoritmos de QRS ancho, los bloqueos de seguridad por fármaco y el resumen descargable quedan para una versión siguiente.
- **Flujo:** el usuario recorre las cinco preguntas de la sección 1.3 con botones (pulso sí/no, estable sí/no, FC, QRS estrecho/ancho, regular/irregular, relación P–QRS) y en cada nodo ve la conducta inicial y el motivo.
- **Rama de QRS ancho:** permite aplicar en paralelo Brugada, aVR y VT score sobre un trazado de ejemplo, con el resultado de cada uno y la advertencia de que "algoritmo negativo" no es "TSV confirmada".
- **Bloqueos de seguridad:** si el usuario elige verapamilo en una taquicardia ancha, o un bloqueante del NAV en una taquicardia ancha e irregular, el simulador frena y muestra la evidencia de la sección 1.5.
- **Trazados:** dibujados para el atlas (SVG propios), sin copiar figuras de guías ni libros; incluye un ejemplo de artefacto con QRS normales visibles a través del ruido.
- **Salida:** resumen descargable de las decisiones tomadas, sin datos de pacientes.

---

## 5. Actividades de Entrenamiento

### 5.1 Preguntas de Opción Múltiple

### Pregunta 1 (PFO)
En un ECG de 12 derivaciones, ¿qué indica un QRS estrecho (menos de 120 ms)?
- A) Que el impulso nació en el ventrículo.
- B) Que el ventrículo se activó por el sistema de His-Purkinje.
- C) Que el paciente está hemodinámicamente estable.
- D) Que hay una vía accesoria conduciendo.
- E) Que la arritmia es por automatismo.
> **Respuesta correcta: B.** Un QRS estrecho significa activación ventricular por la vía normal (His-Purkinje), lo que en una taquicardia casi siempre indica origen supraventricular. No dice nada sobre la estabilidad, y la preexcitación ensancha el QRS. Es fisiología de base, sin cita.

### Pregunta 2 (PFO)
Ante una taquicardia en el monitor, ¿cuál es la primera pregunta que tenés que contestar?
- A) Si el QRS es estrecho o ancho.
- B) Si el ritmo es regular o irregular.
- C) Si tiene pulso y está estable.
- D) Cuál es el mecanismo de la arritmia.
- E) Si hay ondas P visibles.
> **Respuesta correcta: C.** Sin pulso es un paro, y con inestabilidad la conducta es la cardioversión eléctrica antes de cualquier análisis fino. En la FA con inestabilidad hemodinámica la guía ACC/AHA 2023 indica cardioversión eléctrica sincronizada inmediata (Joglar 2023, PMID 38033089).

### Pregunta 3 (PFO)
Un paciente de 60 años con infarto previo consulta con una taquicardia regular de QRS ancho a 170 por minuto. Tiene presión de 120/75 mmHg y está lúcido. ¿Qué conclusión es correcta?
- A) Como está estable, probablemente sea una TSV con aberrancia.
- B) Se puede dar verapamilo para diferenciar TV de TSV.
- C) La estabilidad hemodinámica no sirve para diferenciar TV de TSV.
- D) Si fuera TV, estaría en shock.
- E) Hay que esperar a que se descompense para tratarla.
> **Respuesta correcta: C.** La TV puede tolerarse bien, y diferenciarla por la presión o el estado clínico es un error frecuente (Morady 1985, PMID 4057488). Con infarto previo, una taquicardia ancha y regular se trata como TV. El verapamilo en TV produjo deterioro hemodinámico frecuente (Stewart 1986, PMID 3706928; Buxton 1987, PMID 3578051).

### Pregunta 4 (Residente)
Un paciente joven llega con una taquicardia de QRS ancho, irregular, a 230 por minuto, con complejos de morfología cambiante. Está lúcido y con presión conservada. ¿Qué fármaco está contraindicado?
- A) Procainamida intravenosa.
- B) Ibutilida intravenosa.
- C) Diltiazem intravenoso.
- D) Ninguno, porque está estable.
- E) Sedación para cardioversión eléctrica.
> **Respuesta correcta: C.** Es el patrón de una FA preexcitada. Los fármacos que bloquean el NAV (verapamilo, diltiazem, amiodarona, digoxina, adenosina, betabloqueantes) están contraindicados por riesgo de FV o deterioro hemodinámico; con estabilidad, la guía propone procainamida o ibutilida intravenosas como alternativa a la cardioversión eléctrica (Joglar 2023, PMID 38033089). El verapamilo aceleró la respuesta ventricular en la FA preexcitada (Gulamhusein 1982, PMID 7053894).

### Pregunta 5 (Residente)
Un compañero aplica el algoritmo de Brugada a una taquicardia de QRS ancho, no encuentra criterios de TV y concluye que es una TSV aberrada. ¿Qué le respondés?
- A) Que tiene razón, porque el algoritmo tiene sensibilidad de 99%.
- B) Que en la validación independiente la sensibilidad fue menor y un algoritmo negativo no confirma TSV.
- C) Que el algoritmo de aVR es infalible y hay que usar ese.
- D) Que los algoritmos solo sirven en taquicardias irregulares.
- E) Que hay que dar verapamilo para confirmar el diagnóstico.
> **Respuesta correcta: B.** Los números de Brugada son de la serie original (Brugada 1991, PMID 2022022). Para confiar en un resultado de TSV lo que cuenta es la sensibilidad: en una comparación independiente fue 89% para Brugada (Jastrzebski 2012, PMID 22333239) y en un metaanálisis de 14 estudios 90,3% para Brugada y 90,4% para aVR (Sun 2023, PMID 37487685), o sea que alrededor de 1 de cada 10 TV queda clasificada como TSV. La especificidad baja (59,2% y 64% para Brugada, 60,9% para aVR, en esos mismos trabajos) es el error contrario: TSV que el algoritmo llama TV. Ningún algoritmo autoriza el verapamilo (Stewart 1986, PMID 3706928).

### Pregunta 6 (Especialista)
Paciente con insuficiencia cardíaca y resincronizador, con bloqueo de rama izquierda de base, que hace una taquicardia de QRS ancho. ¿Qué estrategia diagnóstica tiene mejor respaldo?
- A) Aplicar el algoritmo de aVR completo, que mantiene su especificidad con bloqueo de rama.
- B) Usar criterios aislados muy específicos (ausencia de RS en V1–V6, R inicial en aVR) o un puntaje, y comparar con el ECG de base.
- C) Diagnosticar TSV si el QRS se parece a un bloqueo de rama izquierda.
- D) Usar la presión arterial para decidir.
- E) Confiar en la clasificación automática del monitor.
> **Respuesta correcta: B.** En portadores de resincronizador con bloqueo de rama izquierda, la especificidad de los algoritmos cayó a 33–69%, mientras que criterios aislados como la ausencia de RS en V1–V6 o la R inicial en aVR mantuvieron 92–99% (Jastrzebski 2012, PMID 21982040). Un VT score de 3 o más tuvo especificidad de 99,6% en 786 trazados (Jastrzebski 2016, PMID 25995387).

### 5.2 Casos "Detectá el error de guardia"

1. **La taquicardia que "toleraba bien":** Varón de 68 años con infarto anterior antiguo, en la guardia con palpitaciones. Taquicardia regular de QRS ancho a 160 por minuto, presión 115/70 mmHg, lúcido. El residente dice que "si fuera TV estaría chocado", indica verapamilo 5 mg intravenoso y a los pocos minutos el paciente se hipotensa y pierde la conciencia.
   - *Error:* usar la estabilidad para descartar TV y dar verapamilo en una taquicardia ancha de origen incierto. Con cardiopatía isquémica, una taquicardia ancha y regular se trata como TV. La estabilidad no diferencia TV de TSV (Morady 1985, PMID 4057488), y el verapamilo en TV produjo deterioro hemodinámico en 13 de 13 episodios mal diagnosticados (Stewart 1986, PMID 3706928) y colapso que requirió cardioversión en el 44% de otra serie (Buxton 1987, PMID 3578051). Ahora corresponde la cardioversión eléctrica sincronizada inmediata.
2. **La TV de la cama 4:** Paciente en terapia intensiva, en el tercer día de un posoperatorio. Suena la alarma de TV durante la higiene; en una derivación se ve un trazado rápido y ancho. Enfermería trae el carro y el médico de guardia pide amiodarona en bolo sin entrar a la habitación. La curva de saturación seguía igual y en otra derivación se veían QRS normales.
   - *Error:* tratar el monitor sin mirar al paciente. El trazado coincidía con movimiento, la onda de pulso no cambió y había QRS normales marchando en otra derivación: es un artefacto. Los artefactos imitan TV y llevan a intervenciones innecesarias (Barake 2014, PMID 24786818), y en terapia intensiva la mayoría de las TV registradas por el monitor no requirieron ninguna acción (Pelter 2020, PMID 32102049). Primero pulso, presión y curva de saturación.

### 5.3 Flashcards

1. **¿Cuáles son los tres mecanismos de arritmia?** → Automatismo, actividad gatillada y reentrada (Gaztañaga 2012, PMID 22192903).
2. **¿Cuáles son las cinco preguntas de lectura del ritmo?** → ¿Pulso y estable? ¿FC? ¿QRS estrecho o ancho? ¿Regular o irregular? ¿Relación P–QRS?
3. **¿Por qué no se da verapamilo en una taquicardia de QRS ancho de origen incierto?** → Porque si es TV produce colapso hemodinámico con frecuencia (Stewart 1986, PMID 3706928; Buxton 1987, PMID 3578051).
4. **¿Qué fármacos están contraindicados en la FA preexcitada?** → Los que bloquean el NAV: verapamilo, diltiazem, amiodarona, digoxina, adenosina y betabloqueantes (Joglar 2023, PMID 38033089).
5. **¿Qué especificidad tuvo el algoritmo de Brugada en un metaanálisis de 14 estudios?** → 64%, frente a 96,5% en la serie original (Sun 2023, PMID 37487685; Brugada 1991, PMID 2022022).

---

## 6. Referencias

- Gaztañaga L, Marchlinski FE, Betensky BP. Mechanisms of cardiac arrhythmias. Rev Esp Cardiol (Engl Ed). 2012;65(2):174-85. PMID: 22192903 [verificada]
- Qu Z, Liu MB, Olcese R, Karagueuzian H, Garfinkel A, Chen PS, Weiss JN. R-on-T and the initiation of reentry revisited: Integrating old and new concepts. Heart Rhythm. 2022;19(8):1369-1383. PMID: 35364332 [pendiente]
- Joglar JA, Chung MK, et al. 2023 ACC/AHA/ACCP/HRS Guideline for the Diagnosis and Management of Atrial Fibrillation. Circulation. 2024;149(1):e1-e156. PMID: 38033089 [verificada]
- Van Gelder IC, Rienstra M, et al. 2024 ESC Guidelines for the management of atrial fibrillation developed in collaboration with EACTS. Eur Heart J. 2024;45(36):3314-3414. PMID: 39210723 [pendiente]
- Zeppenfeld K, Tfelt-Hansen J, et al. 2022 ESC Guidelines for the management of patients with ventricular arrhythmias and the prevention of sudden cardiac death. Eur Heart J. 2022;43(40):3997-4126. PMID: 36017572 [pendiente]
- Page RL, Joglar JA, et al. 2015 ACC/AHA/HRS Guideline for the Management of Adult Patients With Supraventricular Tachycardia. J Am Coll Cardiol. 2016;67(13):e27-e115. PMID: 26409259 [pendiente]
- Brugada J, Katritsis DG, et al. 2019 ESC Guidelines for the management of patients with supraventricular tachycardia. Eur Heart J. 2020;41(5):655-720. PMID: 31504425 [pendiente]
- Brugada P, Brugada J, Mont L, Smeets J, Andries EW. A new approach to the differential diagnosis of a regular tachycardia with a wide QRS complex. Circulation. 1991;83(5):1649-59. PMID: 2022022 [verificada]
- Vereckei A, Duray G, Szénási G, Altemose GT, Miller JM. New algorithm using only lead aVR for differential diagnosis of wide QRS complex tachycardia. Heart Rhythm. 2008;5(1):89-98. PMID: 18180024 [verificada]
- Jastrzebski M, Kukla P, Czarnecka D, Kawecka-Jaszcz K. Comparison of five electrocardiographic methods for differentiation of wide QRS-complex tachycardias. Europace. 2012;14(8):1165-71. PMID: 22333239 [verificada]
- Sun X, Teng Y, Mu S, Wang Y, Chen H. Diagnostic accuracy of different ECG-based algorithms in wide QRS complex tachycardia: a systematic review and meta-analysis. BMJ Open. 2023;13(7):e069273. PMID: 37487685 [verificada]
- Jastrzebski M, Kukla P, Czarnecka D, Kawecka-Jaszcz K. Specificity of the wide QRS complex tachycardia algorithms in recipients of cardiac resynchronization therapy. J Electrocardiol. 2012;45(3):319-26. PMID: 21982040 [verificada]
- Jastrzębski M, Moskal P, Kukla P, et al. Specificity of wide QRS complex tachycardia criteria and algorithms in patients with ventricular preexcitation. Ann Noninvasive Electrocardiol. 2018;23(2):e12493. PMID: 28901670 [verificada]
- Jastrzebski M, Sasaki K, Kukla P, et al. The ventricular tachycardia score: a novel approach to electrocardiographic diagnosis of ventricular tachycardia. Europace. 2016;18(4):578-84. PMID: 25995387 [verificada]
- Jastrzębski M, Kukla P, Czarnecka D. Ventricular tachycardia score - A novel method for wide QRS complex tachycardia differentiation - Explained. J Electrocardiol. 2017;50(5):704-709. PMID: 28506602 [verificada]
- Stewart RB, Bardy GH, Greene HL. Wide complex tachycardia: misdiagnosis and outcome after emergent therapy. Ann Intern Med. 1986;104(6):766-71. PMID: 3706928 [verificada]
- Buxton AE, Marchlinski FE, Doherty JU, Flores B, Josephson ME. Hazards of intravenous verapamil for sustained ventricular tachycardia. Am J Cardiol. 1987;59(12):1107-10. PMID: 3578051 [verificada]
- Morady F, Baerman JM, DiCarlo LA, et al. A prevalent misconception regarding wide-complex tachycardias. JAMA. 1985;254(19):2790-2. PMID: 4057488 [verificada]
- Gulamhusein S, Ko P, Carruthers SG, Klein GJ. Acceleration of the ventricular response during atrial fibrillation in the Wolff-Parkinson-White syndrome after verapamil. Circulation. 1982;65(2):348-54. PMID: 7053894 [verificada]
- McGovern B, Garan H, Ruskin JN. Precipitation of cardiac arrest by verapamil in patients with Wolff-Parkinson-White syndrome. Ann Intern Med. 1986;104(6):791-4. PMID: 3706931 [verificada]
- Pelter MM, Suba S, Sandoval C, et al. Actionable ventricular tachycardia during in-hospital ECG monitoring and its impact on alarm fatigue. Crit Pathw Cardiol. 2020;19(2):79-86. PMID: 32102049 [verificada]
- Suba S, Sandoval CP, Zègre-Hemsey JK, Hu X, Pelter MM. Contribution of electrocardiographic accelerated ventricular rhythm alarms to alarm fatigue. Am J Crit Care. 2019;28(3):222-229. PMID: 31043402 [verificada]
- Barake W, Baranchuk A, Pinter A. Pseudo-ventricular tachycardia mimicking malignant arrhythmia in a patient with rapid atrial fibrillation. Am J Crit Care. 2014;23(3):270-2. PMID: 24786818 [verificada]
- Knight BP, Pelosi F, Michaud GF, Strickberger SA, Morady F. Clinical consequences of electrocardiographic artifact mimicking ventricular tachycardia. N Engl J Med. 1999;341(17):1270-4. PMID: 10528037 [pendiente]

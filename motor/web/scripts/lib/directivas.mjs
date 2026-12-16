// Directivas de visuales dentro del markdown de los módulos.
// Un visual es un bloque de código con lenguaje "visual" y un objeto JSON adentro:
//   ```visual
//   { "tipo": "ecg", "ritmo": "fa" }
//   ```
// Sin imports de Node: lo usan sync-data (validación) y la web (render).

export const RITMOS_ECG = Object.freeze([
  'sinusal',
  'taquicardia-sinusal',
  'bradicardia-sinusal',
  'fa',
  'aleteo-2-1',
  'trnav',
  'tv-monomorfa',
  'fa-preexcitada',
  'torsades',
  'fv',
  'asistolia',
  'artefacto-tv',
]);

export const TIPOS_MOTOR = Object.freeze(['ecg']);

const CLAVES_ECG = new Set(['tipo', 'ritmo', 'titulo', 'segundos', 'semilla', 'animar', 'calibres']);
const APERTURA_VALLA = /^(`{3,}|~{3,})(.*)$/;
const MAL_ESCRITO = 'bloque visual mal escrito (usá ```visual)';

/** ¿Esta línea cierra una valla abierta con `char` repetido `largo` veces? */
function cierraValla(limpia, char, largo) {
  return limpia.length >= largo && limpia === char.repeat(limpia.length);
}

function leerSpec(texto) {
  let spec;
  try {
    spec = JSON.parse(texto);
  } catch (e) {
    return { error: `JSON inválido en el bloque visual: ${e instanceof Error ? e.message : String(e)}` };
  }
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) return { error: 'el bloque visual tiene que ser un objeto JSON' };
  if (typeof spec.tipo !== 'string' || !spec.tipo.trim()) return { error: 'falta "tipo" en el bloque visual' };
  if (spec.titulo !== undefined && typeof spec.titulo !== 'string') return { error: '"titulo" tiene que ser texto' };
  return { spec };
}

/** Parte el markdown en tramos de texto ('md'), bloques visuales ('visual') y bloques rotos ('error'). */
export function segmentarMarkdown(md) {
  const lineas = (md ?? '').split(/\r?\n/);
  const segmentos = [];
  let texto = [];
  let otraFence = null;

  const cerrarTexto = () => {
    const t = texto.join('\n');
    if (t.trim()) segmentos.push({ tipo: 'md', texto: t });
    texto = [];
  };

  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    const limpia = linea.trim();

    if (otraFence) {
      texto.push(linea);
      if (cierraValla(limpia, otraFence.char, otraFence.largo)) otraFence = null;
      continue;
    }

    const valla = limpia.match(APERTURA_VALLA);
    if (!valla) {
      texto.push(linea);
      continue;
    }
    const char = valla[1][0];
    const largo = valla[1].length;
    const info = valla[2];
    const pareceVisual = info.toLowerCase().replace(/\s+/g, '').startsWith('visual');

    if (pareceVisual && char === '`' && info === 'visual') {
      cerrarTexto();
      const lineaApertura = i + 1;
      const cuerpo = [];
      let j = i + 1;
      while (j < lineas.length && !cierraValla(lineas[j].trim(), char, largo)) {
        cuerpo.push(lineas[j]);
        j++;
      }
      if (j >= lineas.length) {
        segmentos.push({ tipo: 'error', linea: lineaApertura, mensaje: 'bloque visual sin cerrar (falta ```)' });
        return segmentos;
      }
      const r = leerSpec(cuerpo.join('\n'));
      segmentos.push(
        r.error ? { tipo: 'error', linea: lineaApertura, mensaje: r.error } : { tipo: 'visual', linea: lineaApertura, spec: r.spec }
      );
      i = j;
      continue;
    }

    if (pareceVisual) {
      cerrarTexto();
      segmentos.push({ tipo: 'error', linea: i + 1, mensaje: MAL_ESCRITO });
    } else {
      texto.push(linea);
    }
    if (!info.includes(char)) otraFence = { char, largo };
    if (pareceVisual) texto.push(linea);
  }
  cerrarTexto();
  return segmentos;
}

/** Errores de un spec ya parseado. `idsAtlas` son los visuales declarados en atlas.config.json. */
export function erroresDeSpec(spec, idsAtlas = []) {
  if (spec.tipo === 'ecg') {
    const errores = [];
    for (const clave of Object.keys(spec)) {
      if (!CLAVES_ECG.has(clave)) errores.push(`ecg: clave desconocida "${clave}"`);
    }
    if (spec.ritmo === undefined) errores.push('ecg: falta "ritmo"');
    else if (!RITMOS_ECG.includes(spec.ritmo)) errores.push(`ecg: ritmo desconocido "${spec.ritmo}"`);
    if (spec.segundos !== undefined && !(typeof spec.segundos === 'number' && spec.segundos >= 2 && spec.segundos <= 12)) {
      errores.push('ecg: "segundos" tiene que ser un número entre 2 y 12');
    }
    if (spec.semilla !== undefined && !Number.isInteger(spec.semilla)) errores.push('ecg: "semilla" tiene que ser un entero');
    for (const clave of ['animar', 'calibres']) {
      if (spec[clave] !== undefined && typeof spec[clave] !== 'boolean') errores.push(`ecg: "${clave}" tiene que ser true o false`);
    }
    return errores;
  }
  return idsAtlas.includes(spec.tipo) ? [] : [`visual desconocido "${spec.tipo}"`];
}

export function validarDirectivas(md, idsAtlas = []) {
  const errores = [];
  for (const s of segmentarMarkdown(md)) {
    if (s.tipo === 'error') errores.push(`línea ${s.linea}: ${s.mensaje}`);
    if (s.tipo === 'visual') for (const e of erroresDeSpec(s.spec, idsAtlas)) errores.push(`línea ${s.linea}: ${e}`);
  }
  return errores;
}

/** El texto sin los bloques visuales (para el buscador). */
export function quitarVisuales(md) {
  return segmentarMarkdown(md)
    .filter((s) => s.tipo === 'md')
    .map((s) => s.texto)
    .join('\n');
}

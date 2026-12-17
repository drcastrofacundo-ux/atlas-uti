import fs from 'node:fs';
import path from 'node:path';

const SECCIONES = {
  'Pregunta y diseño': 'tipo_pregunta',
  'Población': 'poblacion',
  'Resultado clave': 'resultado_clave',
  'Limitaciones': 'limitaciones',
  'Impacto en la UTI': 'impacto_uti',
  'No sobreinterpretar': 'no_sobreinterpretar',
};

const leer = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

function valor(crudo) {
  const v = crudo.trim();
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v.startsWith('[') && v.endsWith(']')) {
    return v.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  }
  return v.replace(/^["']|["']$/g, '');
}

/** Parser mínimo del frontmatter de una entrada: clave: texto | fecha | true/false | [A, B]. */
function separarFrontmatter(texto) {
  const m = texto.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return null;
  const fm = {};
  for (const linea of m[1].split('\n')) {
    const k = linea.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (k) fm[k[1]] = valor(k[2]);
  }
  return { fm, cuerpo: m[2] };
}

export function parsearEntrada(texto, archivo, config) {
  const errores = [];
  const err = (msg) => errores.push(`evidencia/${archivo}: ${msg}`);
  const partes = separarFrontmatter(texto);
  if (!partes) {
    err('falta el frontmatter');
    return { entrada: null, errores };
  }
  const { fm, cuerpo } = partes;

  const pmid = typeof fm.pmid === 'string' ? fm.pmid : '';
  if (!/^\d{1,8}$/.test(pmid)) err(`PMID inválido (1 a 8 dígitos): "${pmid}"`);
  const fecha = typeof fm.fecha === 'string' ? fm.fecha : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) err(`fecha inválida (AAAA-MM-DD): "${fecha}"`);
  const modulos = Array.isArray(fm.modulos) ? fm.modulos : [];
  if (!modulos.length) err('faltan módulos');
  for (const id of modulos) if (!config.modulos?.[id]) err(`módulo ${id} no está en atlas.config.json`);

  const titulo = (cuerpo.match(/^# (.+)$/m) || [])[1]?.trim() || '';
  if (!titulo) err('falta el título (# ...)');
  const cita = ((cuerpo.match(/^\*\*Cita:\*\*\s*(.+)$/m) || [])[1] || '').trim();
  if (!cita) err('falta la cita (**Cita:** ...)');

  const secciones = {};
  for (const bloque of cuerpo.split(/^## /m).slice(1)) {
    const i = bloque.indexOf('\n');
    const nombre = (i < 0 ? bloque : bloque.slice(0, i)).trim();
    secciones[nombre] = (i < 0 ? '' : bloque.slice(i + 1)).trim();
  }
  const campos = {};
  for (const [nombre, campo] of Object.entries(SECCIONES)) {
    campos[campo] = secciones[nombre] || '';
    if (!campos[campo]) err(`la sección "${nombre}" falta o está vacía`);
  }

  if (errores.length) return { entrada: null, errores };
  return {
    entrada: {
      id: `pmid-${pmid}`,
      fecha_radar: fecha,
      fechas_radar: [fecha],
      titulo,
      cita,
      pmid,
      doi: fm.doi || null,
      ...campos,
      // Sin fuente en el Markdown: valores neutros que exige el tipo de la vista.
      archivo_origen: archivo,
      seccion_radar: '',
      senal_practica: fm.senal_practica === true,
      es_alerta_metodologica: fm.alerta_metodologica === true,
      relevancia_sepsis: '',
      modulos,
    },
    errores,
  };
}

/** Devuelve { evidencia, errores }. evidencia es null si no hay entradas ni JSON heredado. */
export function armarEvidencia(atlasDir, config) {
  const dir = path.join(atlasDir, 'evidencia', 'entradas');
  const archivos = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort() : [];

  if (!archivos.length) {
    const heredado = path.join(atlasDir, 'evidencia', 'evidencia-viva.json');
    return { evidencia: fs.existsSync(heredado) ? JSON.parse(leer(heredado)) : null, errores: [] };
  }

  const errores = [];
  const entradas = [];
  const vistos = new Set();
  for (const f of archivos) {
    const r = parsearEntrada(leer(path.join(dir, f)), f, config);
    errores.push(...r.errores);
    if (!r.entrada) continue;
    if (vistos.has(r.entrada.pmid)) {
      errores.push(`evidencia/${f}: PMID ${r.entrada.pmid} repetido`);
      continue;
    }
    vistos.add(r.entrada.pmid);
    entradas.push(r.entrada);
  }
  entradas.sort((a, b) => b.fecha_radar.localeCompare(a.fecha_radar) || a.pmid.localeCompare(b.pmid));

  const conteo = {};
  for (const e of entradas) for (const m of e.modulos) conteo[m] = (conteo[m] || 0) + 1;
  const fechas = entradas.map((e) => e.fecha_radar).sort();
  return {
    evidencia: {
      ultima_actualizacion: fechas.at(-1) ?? null,
      radars_procesados: 0,
      rango_fechas: { desde: fechas[0] ?? null, hasta: fechas.at(-1) ?? null },
      total_entradas: entradas.length,
      omitidas_solo_cardiologia: 0,
      conteo_por_modulo: conteo,
      chequeo_pubmed: null,
      entradas,
    },
    errores,
  };
}

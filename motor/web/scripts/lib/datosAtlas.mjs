import fs from 'node:fs';
import path from 'node:path';
import { cargarConfig, configPublica } from './atlasConfig.mjs';
import { parseModulo, sanitizeDeep, parseAuditMatrix } from './parseModulo.mjs';
import { validarAtlas } from './validarAtlas.mjs';
import { armarEvidencia } from './evidencia.mjs';

const EVIDENCIA_VACIA = {
  ultima_actualizacion: null,
  radars_procesados: 0,
  rango_fechas: { desde: null, hasta: null },
  total_entradas: 0,
  omitidas_solo_cardiologia: 0,
  conteo_por_modulo: {},
  chequeo_pubmed: null,
  entradas: [],
};

const leer = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

/** Única fuente de verdad del simulador: atlas.config.json. El piloto_fase2 del .md no decide. */
export function aplicarSimuladores(modulos, config) {
  return modulos.map((m) => ({ ...m, pilotoFase2: Boolean(config.modulos[m.id]?.simulador) }));
}

export function armarDatosAtlas(atlasDir) {
  const config = cargarConfig(atlasDir);
  const modDir = path.join(atlasDir, 'modulos');
  const archivos = fs.existsSync(modDir)
    ? fs.readdirSync(modDir).filter((f) => /^[A-Z]\d{2}-.*\.md$/.test(f)).sort()
    : [];
  const parseados = archivos.map((f) =>
    parseModulo(leer(path.join(modDir, f)), f, { entrenamientoId: config.moduloEntrenamiento })
  );
  const { errores, avisos } = validarAtlas(config, parseados);

  const orden = Object.keys(config.modulos);
  const ent = config.moduloEntrenamiento;
  const modulos = parseados
    .map((p) => p.modulo)
    .filter((m) => config.modulos[m.id]?.publicado)
    .sort((a, b) => (a.id === ent) - (b.id === ent) || orden.indexOf(a.id) - orden.indexOf(b.id));

  const ev = armarEvidencia(atlasDir, config);
  errores.push(...ev.errores);
  const evidencia = ev.evidencia ?? EVIDENCIA_VACIA;
  const audPath = path.join(atlasDir, 'auditoria.md');
  const auditoria = fs.existsSync(audPath) ? parseAuditMatrix(leer(audPath)) : [];

  return {
    config,
    modulos: sanitizeDeep(aplicarSimuladores(modulos, config)),
    evidencia: sanitizeDeep(evidencia),
    auditoria: sanitizeDeep(auditoria),
    atlasPublico: configPublica(config),
    errores,
    avisos,
  };
}

export function textoBindings(atlasDir, outputDir) {
  const rel = path.relative(outputDir, atlasDir).split(path.sep).join('/');
  const conVisuales = fs.existsSync(path.join(atlasDir, 'visuales', 'index.ts'));
  return [
    '// Generado por sync-data.mjs: no editar.',
    `export { GLOSARIO } from '${rel}/glosario';`,
    `export { simuladores } from '${rel}/simuladores/index';`,
    ...(conVisuales
      ? [`export { visuales } from '${rel}/visuales/index';`]
      : ["import type { ComponenteVisual } from '../../visuales/tipos';", 'export const visuales: Record<string, ComponenteVisual> = {};']),
    '',
  ].join('\n');
}

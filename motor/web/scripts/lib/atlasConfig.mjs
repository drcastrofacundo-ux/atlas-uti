import fs from 'node:fs';
import path from 'node:path';
import { TIPOS_MOTOR } from './directivas.mjs';

const ID_MODULO = /^[A-Z]\d{2}$/;
const REQUERIDOS = ['id', 'nombre', 'nombreCorto', 'descripcion', 'colorPrincipal', 'storageKey', 'moduloEntrenamiento'];

export function validarConfig(config) {
  const errores = [];
  for (const campo of REQUERIDOS) {
    if (typeof config[campo] !== 'string' || !config[campo].trim()) errores.push(`falta el campo "${campo}"`);
  }
  if (config.publico !== undefined && (typeof config.publico !== 'string' || !config.publico.trim())) {
    errores.push('"publico" tiene que ser texto');
  }
  if (!/^#[0-9A-Fa-f]{6}$/.test(config.colorPrincipal ?? '')) errores.push('colorPrincipal tiene que ser #RRGGBB');

  const ejes = Array.isArray(config.ejes) ? config.ejes : [];
  if (!ejes.length) errores.push('falta al menos un eje');
  for (const eje of ejes) {
    for (const campo of ['id', 'titulo', 'tab', 'desc']) {
      if (!eje[campo]) errores.push(`eje ${eje.id ?? '?'}: falta "${campo}"`);
    }
  }
  const idsEjes = new Set(ejes.map((e) => e.id));

  const modulos = config.modulos && typeof config.modulos === 'object' ? config.modulos : {};
  const ids = Object.keys(modulos);
  if (!ids.length) errores.push('falta al menos un módulo');
  for (const id of ids) {
    const m = modulos[id];
    if (!ID_MODULO.test(id)) errores.push(`id de módulo inválido: ${id}`);
    if (!idsEjes.has(m.eje)) errores.push(`${id}: eje "${m.eje}" no existe`);
    if (!m.corto) errores.push(`${id}: falta "corto"`);
    if (typeof m.publicado !== 'boolean') errores.push(`${id}: falta "publicado" (true/false)`);
    if (m.simulador !== undefined && m.simulador !== null && (typeof m.simulador !== 'string' || !m.simulador.trim())) {
      errores.push(`${id}: "simulador" tiene que ser texto o null`);
    }
  }
  if (config.moduloEntrenamiento && !ids.includes(config.moduloEntrenamiento)) {
    errores.push(`moduloEntrenamiento ${config.moduloEntrenamiento} no está en modulos`);
  }
  if (config.visuales !== undefined) {
    if (!Array.isArray(config.visuales)) {
      errores.push('"visuales" tiene que ser una lista');
    } else {
      for (const v of config.visuales) {
        if (typeof v !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)) errores.push(`visual con id inválido: ${v}`);
        else if (TIPOS_MOTOR.includes(v)) errores.push(`visual "${v}" choca con un visual del motor`);
      }
    }
  }
  return errores;
}

export function cargarConfig(atlasDir) {
  const archivo = path.join(atlasDir, 'atlas.config.json');
  const config = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  const errores = validarConfig(config);
  if (errores.length) {
    throw new Error(`atlas.config.json inválido (${path.basename(atlasDir)}):\n- ${errores.join('\n- ')}`);
  }
  return config;
}

/** Lo que va a la web: sin las búsquedas de PubMed ni los filtros de Gmail. */
export function configPublica(config) {
  const { pubmed: _pubmed, gmail: _gmail, ...resto } = config;
  return resto;
}

import { validarDirectivas } from './directivas.mjs';

const CAMPOS_CON_VISUALES = {
  capaBaseMd: 'Capa Base',
  capaFronteraMd: 'Capa Profundidad',
  mitosMd: 'Mitos',
  simuladorSpecMd: 'Especificación del Simulador',
  actividadesMd: 'Actividades',
  casoTMd: 'Caso T',
  monitorMienteMd: 'El monitor miente',
};

export function validarAtlas(config, parseados) {
  const errores = [];
  const avisos = [];
  const porId = new Map(parseados.map((p) => [p.modulo.id, p]));

  for (const [id, info] of Object.entries(config.modulos)) {
    if (info.publicado && !porId.has(id)) errores.push(`${id}: está publicado pero no tiene archivo`);
  }

  for (const { modulo, control } of parseados) {
    const id = modulo.id;
    const info = config.modulos[id];
    if (!info) {
      errores.push(`${id}: el archivo existe pero el módulo no está en atlas.config.json`);
      continue;
    }
    if (!info.publicado) continue;

    if (id !== config.moduloEntrenamiento) {
      if (!modulo.capaBaseMd.trim()) errores.push(`${id}: falta la Capa Base`);
      if (!modulo.referenciasMd.trim()) errores.push(`${id}: faltan las Referencias`);
    }
    if (modulo.mcqs.length !== control.preguntasEscritas) {
      errores.push(
        `${id}: hay ${control.preguntasEscritas} preguntas escritas pero solo ${modulo.mcqs.length} con formato válido (5 opciones y respuesta)`
      );
    }
    for (const q of modulo.mcqs) {
      if (!q.justificacion.trim()) errores.push(`${q.id}: falta la justificación`);
    }
    for (const pmid of control.pmids) {
      if (pmid.length > 8) errores.push(`${id}: PMID imposible ${pmid}`);
    }
    for (const [campo, seccion] of Object.entries(CAMPOS_CON_VISUALES)) {
      for (const e of validarDirectivas(modulo[campo] ?? '', config.visuales ?? [])) errores.push(`${id} (${seccion}) ${e.replace(/^línea (\d+):/, 'línea $1 de la sección:')}`);
    }

    if (modulo.pilotoFase2) {
      avisos.push(`${id}: "piloto_fase2" del .md se ignora; el simulador se declara con "simulador" en atlas.config.json`);
    }
    if (modulo.citas.pendientes > 0) avisos.push(`${id}: ${modulo.citas.pendientes} cita(s) pendiente(s) de verificar`);
    if (modulo.mcqs.length === 0) avisos.push(`${id}: no tiene preguntas`);
  }
  return { errores, avisos };
}

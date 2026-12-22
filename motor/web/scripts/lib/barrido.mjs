// Lógica pura del barrido de PubMed: sin red ni disco, para probarla con datos fijos.
// La salida (cola de candidatos y descartes) es privada: nunca entra en la web.

const ID_MODULO = /^[A-Z]\d{2}$/;
const ORDEN_DISENO = { 'guía': 0, ECA: 1, 'metaanálisis/RS': 2, otro: 3 };
export const MARCA_INDICE = '📧 visto en tu correo/índice';

const probarRegex = (fuente) => {
  try {
    new RegExp(fuente, 'i');
    return null;
  } catch (e) {
    return e.message;
  }
};

/** Errores de la sección "pubmed" de atlas.config.json (vacío si está bien). */
export function validarPubmed(pubmed, config) {
  const errores = [];
  if (!pubmed || typeof pubmed !== 'object') return ['falta la sección "pubmed"'];
  if (typeof pubmed.consulta !== 'string' || !pubmed.consulta.trim()) errores.push('pubmed.consulta está vacía');
  const revisar = (fuente, donde) => {
    if (typeof fuente !== 'string' || !fuente) return errores.push(`${donde}: patrón vacío o no es texto`);
    const e = probarRegex(fuente);
    if (e) errores.push(`${donde}: patrón inválido "${fuente}" (${e})`);
  };
  (Array.isArray(pubmed.excluir) ? pubmed.excluir : []).forEach((p, i) => revisar(p, `pubmed.excluir[${i}]`));
  if (pubmed.excluir !== undefined && !Array.isArray(pubmed.excluir)) errores.push('pubmed.excluir tiene que ser una lista');

  const reglas = pubmed.reglasModulos;
  if (!Array.isArray(reglas) || !reglas.length) errores.push('pubmed.reglasModulos tiene que ser una lista no vacía');
  for (const [i, r] of (Array.isArray(reglas) ? reglas : []).entries()) {
    const donde = `pubmed.reglasModulos[${i}]`;
    if (!ID_MODULO.test(r?.modulo ?? '') || !config?.modulos?.[r.modulo]) errores.push(`${donde}: módulo ${r?.modulo} no está en atlas.config.json`);
    if (!Array.isArray(r?.patrones) || !r.patrones.length) errores.push(`${donde}: faltan patrones`);
    (r?.patrones ?? []).forEach((p, j) => revisar(p, `${donde}.patrones[${j}]`));
    for (const campo of ['requiere', 'excluye']) {
      if (r?.[campo] === undefined) continue;
      if (!Array.isArray(r[campo]) || !r[campo].length) errores.push(`${donde}: "${campo}" tiene que ser una lista no vacía`);
      else r[campo].forEach((p, j) => revisar(p, `${donde}.${campo}[${j}]`));
    }
  }

  const tiers = pubmed.revistasTier;
  if (!tiers || typeof tiers !== 'object') errores.push('pubmed.revistasTier tiene que ser un objeto { "1": [...], "2": [...] }');
  else
    for (const [t, lista] of Object.entries(tiers)) {
      if (!/^[12]$/.test(t)) errores.push(`pubmed.revistasTier: tier "${t}" (solo 1 o 2; el resto es 3)`);
      if (!Array.isArray(lista)) errores.push(`pubmed.revistasTier.${t} tiene que ser una lista`);
    }
  return errores;
}

const normRevista = (s) => String(s ?? '').toLowerCase().trim().replace(/\.$/, '').replace(/\s+/g, ' ');

/** Regex listas para usar. Llamar después de validarPubmed. */
export function compilarPubmed(pubmed) {
  const rx = (f) => new RegExp(f, 'i');
  const tiers = new Map();
  for (const [t, lista] of Object.entries(pubmed.revistasTier ?? {})) for (const r of lista) tiers.set(normRevista(r), Number(t));
  return {
    consulta: pubmed.consulta,
    excluir: (pubmed.excluir ?? []).map((f) => ({ fuente: f, rx: rx(f) })),
    reglas: (pubmed.reglasModulos ?? []).map((r) => ({
      modulo: r.modulo,
      patrones: r.patrones.map(rx),
      requiere: r.requiere ? r.requiere.map(rx) : null,
      excluye: r.excluye ? r.excluye.map(rx) : null,
    })),
    tiers,
  };
}

/** Consulta del atlas + rango por fecha de ingreso a PubMed ([edat]): no se pierde lo recién indexado. */
export function armarTermino(consulta, desde, hasta) {
  const f = (iso) => iso.replaceAll('-', '/');
  return `(${consulta}) AND ("${f(desde)}"[edat] : "${f(hasta)}"[edat])`;
}

/** PMID de las líneas del índice de papers de la bóveda ("PMID 123" o "PMID: [123](...)"). */
export function pmidsDelIndice(md) {
  const vistos = [];
  for (const m of md.matchAll(/PMID:?\s*\[?(\d{1,8})\b/gi)) if (!vistos.includes(m[1])) vistos.push(m[1]);
  return vistos;
}

/** PMID de las entradas aprobadas: el nombre del archivo empieza con <pmid>- (lo exige evidencia.mjs). */
export function pmidsDeEntradas(archivos) {
  return archivos.filter((f) => f.endsWith('.md')).map((f) => (f.match(/^(\d{1,8})-/) || [])[1]).filter(Boolean);
}

/**
 * Módulos por palabras del título, en el orden de las reglas (el primero es el principal).
 * Una regla aplica si coincide algún patrón, algún "requiere" (si tiene) y ningún "excluye" (si tiene).
 * Un módulo puede tener varias reglas.
 */
export function asignarModulos(titulo, reglas) {
  const out = [];
  for (const r of reglas) {
    if (out.includes(r.modulo)) continue;
    if (!r.patrones.some((p) => p.test(titulo))) continue;
    if (r.requiere && !r.requiere.some((p) => p.test(titulo))) continue;
    if (r.excluye && r.excluye.some((p) => p.test(titulo))) continue;
    out.push(r.modulo);
  }
  return out;
}

export function patronExcluido(titulo, excluir) {
  return excluir.find((e) => e.rx.test(titulo))?.fuente ?? null;
}

/** Coincidencia exacta del nombre abreviado: "Lancet Oncol" no es "Lancet". */
export function tierRevista(revista, tiers) {
  return tiers.get(normRevista(revista)) ?? 3;
}

export function disenoDe(tipos) {
  const t = (tipos ?? []).map((x) => String(x).toLowerCase());
  if (t.some((x) => x.includes('guideline') || x.includes('consensus'))) return 'guía';
  if (t.some((x) => x.includes('meta-analysis') || x.includes('systematic review'))) return 'metaanálisis/RS';
  if (t.some((x) => x.includes('randomized controlled trial'))) return 'ECA';
  return 'otro';
}

/** Un registro de esummary (JSON) a la forma que usa el barrido. */
export function normalizarResumen(uid, r) {
  const doi = (r.articleids ?? []).find((a) => a.idtype === 'doi')?.value ?? '';
  return {
    pmid: String(uid),
    doi: doi.toLowerCase(),
    titulo: String(r.title ?? '').trim(),
    revista: String(r.source ?? '').trim(),
    fecha: String(r.pubdate ?? '').trim(),
    tipos: Array.isArray(r.pubtype) ? r.pubtype : [],
  };
}

/**
 * Filtra los registros de esta corrida.
 * conocidos: { citados, entradas, descartados } (Set de PMID). indice: Set de PMID de la bóveda.
 */
export function clasificar({ registros, conocidos, indice, pubmed, hoy }) {
  const conteo = {
    encontrados: registros.length,
    ya_citados: 0,
    ya_en_entradas: 0,
    ya_descartados: 0,
    excluidos: 0,
    excluidos_por_patron: {},
    no_pertinentes: 0,
    nuevos: 0,
  };
  const candidatos = [];
  for (const r of registros) {
    if (conocidos.citados.has(r.pmid)) { conteo.ya_citados++; continue; }
    if (conocidos.entradas.has(r.pmid)) { conteo.ya_en_entradas++; continue; }
    if (conocidos.descartados.has(r.pmid)) { conteo.ya_descartados++; continue; }
    const patron = patronExcluido(r.titulo, pubmed.excluir);
    if (patron) {
      conteo.excluidos++;
      conteo.excluidos_por_patron[patron] = (conteo.excluidos_por_patron[patron] ?? 0) + 1;
      continue;
    }
    const modulos = asignarModulos(r.titulo, pubmed.reglas);
    if (!modulos.length) { conteo.no_pertinentes++; continue; }
    candidatos.push({
      pmid: r.pmid,
      doi: r.doi,
      titulo: r.titulo,
      revista: r.revista,
      fecha: r.fecha,
      diseno: disenoDe(r.tipos),
      tier: tierRevista(r.revista, pubmed.tiers),
      modulos,
      en_indice: indice.has(r.pmid),
      primera_vez: hoy,
      visto: hoy,
    });
  }
  conteo.nuevos = candidatos.length;
  return { candidatos, conteo };
}

/** PMID de las casillas tildadas (- [x]) del candidatos.md. */
export function tildadosDelMd(md) {
  const out = new Set();
  for (const linea of md.split(/\r?\n/)) {
    const m = linea.match(/^\s*- \[[xX]\].*?PMID (\d{1,8})\b/);
    if (m) out.add(m[1]);
  }
  return out;
}

/**
 * La cola se acumula. Un ítem sale por dos caminos explícitos: se cita en un módulo / se aprueba
 * como entrada, o se tilda su casilla (y entonces pasa a descartados).
 */
export function fusionarCola({ previa, nuevos, tildados, conocidos, hoy, pubmed = null }) {
  const porPmid = new Map();
  for (const c of previa) porPmid.set(String(c.pmid), c);
  for (const n of nuevos) {
    const viejo = porPmid.get(n.pmid);
    porPmid.set(n.pmid, viejo ? { ...n, primera_vez: viejo.primera_vez ?? n.primera_vez, en_indice: Boolean(viejo.en_indice || n.en_indice) } : n);
  }
  const cola = [];
  const descartados = [];
  for (const c of porPmid.values()) {
    if (tildados.has(c.pmid)) {
      descartados.push({ pmid: c.pmid, titulo: c.titulo, fecha: hoy });
      continue;
    }
    if (conocidos.citados.has(c.pmid) || conocidos.entradas.has(c.pmid) || conocidos.descartados.has(c.pmid)) continue;
    if (pubmed) {
      // Si las reglas cambiaron, lo previo se vuelve a filtrar; lo que ya no entra sale sin ir a descartados.
      if (patronExcluido(c.titulo, pubmed.excluir)) continue;
      const modulos = asignarModulos(c.titulo, pubmed.reglas);
      if (!modulos.length) continue;
      cola.push({ ...c, modulos, tier: tierRevista(c.revista, pubmed.tiers) });
    } else cola.push(c);
  }
  const yaDescartados = new Set(descartados.map((d) => d.pmid));
  for (const p of tildados) if (!yaDescartados.has(p)) descartados.push({ pmid: p, titulo: '', fecha: hoy });
  return { cola: ordenarCola(cola), descartados };
}

/** Nuevo = no estaba en la cola anterior, aunque PubMed lo vuelva a devolver en esta ventana. */
export function contarCola({ previa, cola }) {
  const antes = new Set(previa.map((c) => String(c.pmid)));
  const arrastrados = cola.filter((c) => antes.has(String(c.pmid))).length;
  return { nuevos: cola.length - arrastrados, arrastrados };
}

const anio = (fecha) => Number((String(fecha).match(/\d{4}/) || [])[0] ?? 0);

export function ordenarCola(cola) {
  return [...cola].sort(
    (a, b) =>
      a.tier - b.tier ||
      Number(b.en_indice) - Number(a.en_indice) ||
      (ORDEN_DISENO[a.diseno] ?? 9) - (ORDEN_DISENO[b.diseno] ?? 9) ||
      anio(b.fecha) - anio(a.fecha) ||
      a.titulo.localeCompare(b.titulo)
  );
}

const fechaCorta = (iso) => iso.split('-').reverse().join('/');

function lineaCandidato(c) {
  const otros = c.modulos.slice(1);
  const partes = [
    `- [ ] **${c.titulo}** — *${c.revista}* ${c.fecha} · ${c.diseno} · tier ${c.tier} · [PMID ${c.pmid}](https://pubmed.ncbi.nlm.nih.gov/${c.pmid}/)`,
  ];
  if (otros.length) partes.push(`también ${otros.join(', ')}`);
  if (c.en_indice) partes.push(MARCA_INDICE);
  return partes.join(' · ');
}

/** candidatos.md: agrupado por módulo principal, primero tier 1–2. Privado (va en .gitignore). */
export function armarMarkdown({ cola, resumen: r, config }) {
  const altos = cola.filter((c) => c.tier <= 2).length;
  const lineas = [
    '---',
    'tipo: cola-revision',
    `generado: ${r.hasta}`,
    '---',
    '',
    `# Cola de candidatos · ${config.nombre}`,
    '',
    `Última corrida: ${fechaCorta(r.desde)} – ${fechaCorta(r.hasta)} (fecha de ingreso a PubMed). ` +
      `PubMed y el índice de la bóveda devolvieron **${r.encontrados}** artículos (${r.del_indice} del índice); ` +
      `**${r.ya_citados}** ya citados en un módulo, **${r.ya_en_entradas}** ya aprobados en Evidencia Viva, **${r.ya_descartados}** ya descartados; ` +
      `se excluyeron por título **${r.excluidos}** (pediátricos, animales, crónicos) y **${r.no_pertinentes}** sin módulo asignable.`,
    `**${r.nuevos}** candidatos nuevos y **${r.arrastrados}** que venían sin revisar: la cola queda en **${cola.length}**, ` +
      `**${altos}** de revistas de primera o segunda línea.`,
    '',
    '> **La cola se acumula.** Un artículo sale cuando se cita en un módulo o se aprueba como entrada de Evidencia Viva, ' +
      'o cuando **tildás su casilla** (pasa a `descartados.json` y no vuelve). Si no hacés ninguna de las dos, sigue acá.',
    '',
    '> **Nada de esto está publicado.** El módulo se asigna por palabras del título: revisar antes de promover. ' +
      'Una entrada se escribe solo desde el abstract de PubMed, con su PMID.',
    '',
  ];
  const grupos = new Map();
  for (const c of cola) {
    const m = c.modulos[0];
    if (!grupos.has(m)) grupos.set(m, []);
    grupos.get(m).push(c);
  }
  for (const m of [...grupos.keys()].sort()) {
    const items = ordenarCola(grupos.get(m));
    const corto = config.modulos?.[m]?.corto;
    lineas.push(`## ${m}${corto ? ` · ${corto}` : ''} (${items.length})`, '');
    const altosM = items.filter((c) => c.tier <= 2);
    const restoM = items.filter((c) => c.tier > 2);
    if (altosM.length) lineas.push('### Tier 1–2', '', ...altosM.map(lineaCandidato), '');
    if (restoM.length) lineas.push('### Tier 3', '', ...restoM.map(lineaCandidato), '');
  }
  return lineas.join('\n');
}

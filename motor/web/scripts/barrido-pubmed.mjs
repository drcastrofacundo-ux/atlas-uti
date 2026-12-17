// Barrido de PubMed (+ PMID del índice de papers de la bóveda) → cola privada de candidatos.
//
// Uso (desde motor/web):
//   node scripts/barrido-pubmed.mjs --atlas arritmias --dias 35 [--indice "<ruta a 04-Recursos/Papers/_indice.md>"]
//
// Escribe atlas/<id>/evidencia/candidatos.md, candidatos.json y descartados.json, que van en .gitignore:
// nada de esto se publica. Una entrada de Evidencia Viva se escribe a mano desde el abstract, con su PMID.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cargarConfig } from './lib/atlasConfig.mjs';
import { parseModulo } from './lib/parseModulo.mjs';
import {
  validarPubmed,
  compilarPubmed,
  armarTermino,
  pmidsDelIndice,
  pmidsDeEntradas,
  normalizarResumen,
  clasificar,
  tildadosDelMd,
  fusionarCola,
  armarMarkdown,
} from './lib/barrido.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
// Identificación genérica para NCBI: sin correo ni datos personales.
const TOOL = 'atlas-uti';
const PAUSA_MS = 400;

function args(argv) {
  const out = { dias: 35 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--atlas') out.atlas = argv[++i];
    else if (a === '--dias') out.dias = Number(argv[++i]);
    else if (a === '--indice') out.indice = argv[++i];
    else throw new Error(`argumento desconocido: ${a}`);
  }
  if (!out.atlas) throw new Error('falta --atlas <id>');
  if (!Number.isInteger(out.dias) || out.dias < 1) throw new Error('--dias tiene que ser un entero positivo');
  return out;
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
let ultimo = 0;

async function pedir(endpoint, params) {
  const cuerpo = new URLSearchParams({ db: 'pubmed', retmode: 'json', tool: TOOL, ...params });
  for (let intento = 1; intento <= 4; intento++) {
    const espera = ultimo + PAUSA_MS - Date.now();
    if (espera > 0) await dormir(espera);
    ultimo = Date.now();
    try {
      const r = await fetch(`${EUTILS}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: cuerpo,
        signal: AbortSignal.timeout(30_000),
      });
      if (r.status === 429 || r.status >= 500) throw new Error(`HTTP ${r.status}`);
      if (!r.ok) throw new Error(`HTTP ${r.status} (sin reintento)`);
      return await r.json();
    } catch (e) {
      if (String(e.message).includes('sin reintento') || intento === 4) throw new Error(`PubMed no respondió (${endpoint}): ${e.message}`);
      await dormir(1500 * intento);
    }
  }
}

async function esearch(termino) {
  const retmax = 9999;
  const r = await pedir('esearch.fcgi', { term: termino, retmax: String(retmax) });
  const res = r.esearchresult ?? {};
  if (res.ERROR) throw new Error(`esearch: ${res.ERROR}`);
  const total = Number(res.count ?? 0);
  if (total > retmax) console.warn(`aviso: PubMed encontró ${total}, se toman los primeros ${retmax}; achicá --dias`);
  return res.idlist ?? [];
}

async function esummary(pmids) {
  const registros = [];
  for (let i = 0; i < pmids.length; i += 200) {
    const r = await pedir('esummary.fcgi', { id: pmids.slice(i, i + 200).join(',') });
    const res = r.result ?? {};
    for (const uid of res.uids ?? []) if (!res[uid]?.error) registros.push(normalizarResumen(uid, res[uid]));
  }
  return registros;
}

const leer = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const leerJson = (f, defecto) => {
  if (!fs.existsSync(f)) return defecto;
  try {
    return JSON.parse(leer(f));
  } catch {
    console.warn(`aviso: ${path.basename(f)} no se pudo leer; se ignora`);
    return defecto;
  }
};
const isoHoy = () => new Date().toISOString().slice(0, 10);
const isoMenos = (iso, dias) => new Date(Date.parse(iso) - dias * 86_400_000).toISOString().slice(0, 10);

async function main() {
  const op = args(process.argv.slice(2));
  const atlasDir = path.join(REPO, 'atlas', op.atlas);
  const config = cargarConfig(atlasDir);
  const errores = validarPubmed(config.pubmed, config);
  if (errores.length) throw new Error(`atlas.config.json → pubmed:\n- ${errores.join('\n- ')}`);
  const pubmed = compilarPubmed(config.pubmed);

  const evDir = path.join(atlasDir, 'evidencia');
  fs.mkdirSync(evDir, { recursive: true });
  const rutas = {
    md: path.join(evDir, 'candidatos.md'),
    json: path.join(evDir, 'candidatos.json'),
    descartados: path.join(evDir, 'descartados.json'),
  };

  // Lo ya conocido: citado en un módulo, aprobado como entrada, o descartado antes.
  const modDir = path.join(atlasDir, 'modulos');
  const citados = new Set();
  for (const f of fs.existsSync(modDir) ? fs.readdirSync(modDir).filter((x) => /^[A-Z]\d{2}-.*\.md$/.test(x)) : []) {
    const { control } = parseModulo(leer(path.join(modDir, f)), f, { entrenamientoId: config.moduloEntrenamiento });
    control.pmids.forEach((p) => citados.add(p));
  }
  const entDir = path.join(evDir, 'entradas');
  const entradas = new Set(pmidsDeEntradas(fs.existsSync(entDir) ? fs.readdirSync(entDir) : []));
  const descartadosPrevios = leerJson(rutas.descartados, []);
  const tildados = fs.existsSync(rutas.md) ? tildadosDelMd(leer(rutas.md)) : new Set();
  const conocidos = {
    citados,
    entradas,
    descartados: new Set([...descartadosPrevios.map((d) => String(d.pmid)), ...tildados]),
  };

  const hasta = isoHoy();
  const desde = isoMenos(hasta, op.dias);
  const termino = armarTermino(pubmed.consulta, desde, hasta);
  const ids = await esearch(termino);

  let indice = [];
  if (op.indice) {
    if (!fs.existsSync(op.indice)) throw new Error(`no existe el índice: ${op.indice}`);
    indice = pmidsDelIndice(leer(op.indice));
  }
  const todos = [...new Set([...ids, ...indice])];
  const registros = await esummary(todos);

  const hoy = hasta;
  const { candidatos, conteo } = clasificar({ registros, conocidos, indice: new Set(indice), pubmed, hoy });
  const previa = leerJson(rutas.json, { candidatos: [] }).candidatos ?? [];
  const { cola, descartados } = fusionarCola({
    previa,
    nuevos: candidatos,
    tildados,
    pubmed,
    conocidos: { ...conocidos, descartados: new Set(descartadosPrevios.map((d) => String(d.pmid))) },
    hoy,
  });

  const yaDescartados = new Set(descartadosPrevios.map((d) => String(d.pmid)));
  const todosDescartados = [...descartadosPrevios, ...descartados.filter((d) => !yaDescartados.has(d.pmid))];
  const nuevosPmid = new Set(candidatos.map((c) => c.pmid));
  const resumen = {
    desde,
    hasta,
    ...conteo,
    del_indice: indice.length,
    arrastrados: cola.filter((c) => !nuevosPmid.has(c.pmid)).length,
    tildados_a_descartados: descartados.length,
  };

  fs.writeFileSync(rutas.descartados, JSON.stringify(todosDescartados, null, 2) + '\n', 'utf8');
  fs.writeFileSync(rutas.json, JSON.stringify({ generado: hasta, consulta: termino, resumen, candidatos: cola }, null, 2) + '\n', 'utf8');
  fs.writeFileSync(rutas.md, armarMarkdown({ cola, resumen, config }) + '\n', 'utf8');

  const porModulo = {};
  for (const c of cola) porModulo[c.modulos[0]] = (porModulo[c.modulos[0]] ?? 0) + 1;
  console.log(
    `OK barrido ${op.atlas} (${desde} → ${hasta}): ${conteo.encontrados} encontrados (${ids.length} PubMed + ${indice.length} índice), ` +
      `${conteo.ya_citados} ya citados, ${conteo.ya_en_entradas} en entradas, ${conteo.ya_descartados} ya descartados, ` +
      `${conteo.excluidos} excluidos, ${conteo.no_pertinentes} sin módulo; ${conteo.nuevos} nuevos + ${resumen.arrastrados} arrastrados = ` +
      `${cola.length} en la cola (${cola.filter((c) => c.tier <= 2).length} tier 1–2); ${descartados.length} tildados → descartados`
  );
  console.log(`por módulo: ${Object.entries(porModulo).sort().map(([m, n]) => `${m} ${n}`).join(' · ')}`);
}

main().catch((e) => {
  console.error(`ERROR: ${e.message}`);
  process.exit(1);
});

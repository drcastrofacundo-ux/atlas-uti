import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { armarDatosAtlas, textoBindings } from './lib/datosAtlas.mjs';
import { assertNoLocalPaths } from './lib/parseModulo.mjs';

const WEB_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO_ROOT = path.resolve(WEB_ROOT, '..', '..');
const OUTPUT_DIR = path.join(WEB_ROOT, 'src', 'data', 'generated');

const atlasDir = process.env.ATLAS_DIR
  ? path.resolve(process.env.ATLAS_DIR)
  : path.join(REPO_ROOT, 'atlas', process.env.ATLAS_ID || 'arritmias');

const datos = armarDatosAtlas(atlasDir);
const soloAviso = process.env.ATLAS_VALIDACION === 'aviso';

for (const a of datos.avisos) console.warn(`AVISO ${datos.config.id}: ${a}`);
if (datos.errores.length) {
  const lista = datos.errores.map((e) => `  - ${e}`).join('\n');
  if (!soloAviso) {
    console.error(`ERROR sync-data (${datos.config.id}):\n${lista}`);
    process.exit(1);
  }
  console.warn(`AVISO sync-data (${datos.config.id}), errores tolerados por ATLAS_VALIDACION=aviso:\n${lista}`);
}

assertNoLocalPaths('modules.json', datos.modulos);
assertNoLocalPaths('evidencia-viva.json', datos.evidencia);
assertNoLocalPaths('auditoria.json', datos.auditoria);
assertNoLocalPaths('atlas.json', datos.atlasPublico);

fs.mkdirSync(OUTPUT_DIR, { recursive: true });
const escribir = (nombre, valor) =>
  fs.writeFileSync(path.join(OUTPUT_DIR, nombre), JSON.stringify(valor, null, 2), 'utf8');
escribir('modules.json', datos.modulos);
escribir('evidencia-viva.json', datos.evidencia);
escribir('auditoria.json', datos.auditoria);
escribir('atlas.json', datos.atlasPublico);
fs.writeFileSync(path.join(OUTPUT_DIR, 'atlas-bindings.ts'), textoBindings(atlasDir, OUTPUT_DIR), 'utf8');

const n = (k) => datos.modulos.reduce((s, m) => s + m[k].length, 0);
console.log(
  `OK sync-data ${datos.config.id}: ${datos.modulos.length} módulos, ${n('mcqs')} MCQs, ${n('casosError')} casos, ${n('flashcards')} flashcards`
);

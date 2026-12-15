// Compila cada atlas de REPO/atlas (menos las carpetas que empiezan con "_") en REPO/dist/<id>/
// y escribe la portada en REPO/dist/index.html.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cargarConfig } from './lib/atlasConfig.mjs';
import { renderPortada } from './lib/portada.mjs';

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(WEB, '..', '..');
const ATLAS = path.join(REPO, 'atlas');
const DIST = path.join(REPO, 'dist');

fs.rmSync(DIST, { recursive: true, force: true });
const ids = fs
  .readdirSync(ATLAS)
  .filter((d) => !d.startsWith('_') && fs.existsSync(path.join(ATLAS, d, 'atlas.config.json')))
  .sort();

const resumen = [];
for (const id of ids) {
  const out = path.join(DIST, id);
  execSync('npm run build', {
    cwd: WEB,
    stdio: 'inherit',
    env: { ...process.env, ATLAS_ID: id, ATLAS_DIR: '', ATLAS_OUT_DIR: out },
  });
  const c = cargarConfig(path.join(ATLAS, id));
  const mods = Object.values(c.modulos);
  resumen.push({
    id,
    nombre: c.nombre,
    descripcion: c.descripcion,
    colorPrincipal: c.colorPrincipal,
    modulosPublicados: mods.filter((m) => m.publicado).length,
    modulosTotales: mods.length,
  });
}
fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'index.html'), renderPortada(resumen), 'utf8');
console.log(`OK build-all: ${ids.join(', ')}`);

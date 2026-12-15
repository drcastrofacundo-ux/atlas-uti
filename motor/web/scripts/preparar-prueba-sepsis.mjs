// Copia el contenido de sepsis a atlas/_sepsis-prueba para probar que el motor es genérico.
// Solo lee Sepsis-Atlas-UTI; no escribe nada ahí.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(WEB, '..', '..');
const SEPSIS = path.resolve(REPO, '..', 'Sepsis-Atlas-UTI');
const DEST = path.join(REPO, 'atlas', '_sepsis-prueba');

const EJES = [
  { id: 'bases', titulo: 'Eje I · Bases y Respuesta', tab: 'Eje I', desc: 'Definición, inmunopatología y endotelio' },
  { id: 'hemodinamia', titulo: 'Eje II · Perfusión y Hemodinamia', tab: 'Eje II', desc: 'Microcirculación, fluidos, vasoactivos y POCUS' },
  { id: 'antimicrobianos', titulo: 'Eje III · Infección y Antimicrobianos', tab: 'Eje III', desc: 'Diagnóstico, foco y PK/PD' },
  { id: 'organos_sati', titulo: 'Eje IV · Órganos y SATI', tab: 'Eje IV', desc: 'Coagulación, órganos y soporte' },
];
const EJE = {
  M01: 'bases', M02: 'bases', M03: 'bases', M20: 'bases',
  M04: 'hemodinamia', M05: 'hemodinamia', M06: 'hemodinamia', M07: 'hemodinamia',
  M09: 'antimicrobianos', M14: 'antimicrobianos', M16: 'antimicrobianos',
  M08: 'organos_sati', M10: 'organos_sati', M11: 'organos_sati', M12: 'organos_sati',
  M15: 'organos_sati', M17: 'organos_sati', M18: 'organos_sati', M19: 'organos_sati',
};

fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(path.join(DEST, 'modulos'), { recursive: true });
fs.mkdirSync(path.join(DEST, 'simuladores'), { recursive: true });

const base = path.join(SEPSIS, 'base-conocimiento');
const archivos = fs.readdirSync(base).filter((f) => /^M\d{2}-.*\.md$/.test(f));
for (const f of archivos) fs.copyFileSync(path.join(base, f), path.join(DEST, 'modulos', f));

fs.copyFileSync(path.join(SEPSIS, 'web', 'src', 'data', 'glosario.ts'), path.join(DEST, 'glosario.ts'));
fs.writeFileSync(
  path.join(DEST, 'simuladores', 'index.ts'),
  "import type React from 'react';\n\nexport const simuladores: Record<string, React.ComponentType> = {};\n"
);

fs.mkdirSync(path.join(DEST, 'evidencia'), { recursive: true });
fs.copyFileSync(path.join(base, 'evidencia-viva.json'), path.join(DEST, 'evidencia', 'evidencia-viva.json'));
fs.copyFileSync(path.join(base, '00-matriz-fuentes.md'), path.join(DEST, 'auditoria.md'));

const modulos = Object.fromEntries(
  archivos.map((f) => f.slice(0, 3)).sort().map((id) => [
    id,
    { eje: EJE[id] ?? 'organos_sati', corto: id, motivo: 'arterial', simulador: null, publicado: true },
  ])
);
fs.writeFileSync(
  path.join(DEST, 'atlas.config.json'),
  JSON.stringify(
    {
      id: 'sepsis-prueba',
      nombre: 'Sepsis Atlas UTI (prueba del motor)',
      nombreCorto: 'Sepsis',
      descripcion: 'Contenido de sepsis cargado en el motor común, solo para probar.',
      publico: 'Residencia R2–R3 SATI',
      colorPrincipal: '#3FD8C8',
      storageKey: 'atlas_uti_sepsis_prueba_v1',
      moduloEntrenamiento: 'M12',
      ejes: EJES,
      modulos,
      pubmed: { consulta: '', excluir: [] },
      gmail: { remitentes: [], palabras: [] },
      utiTools: { baseUrl: 'https://uti-tools.netlify.app', tools: {}, modulos: {} },
    },
    null,
    2
  )
);
console.log(`OK: ${archivos.length} módulos de sepsis copiados a ${path.relative(REPO, DEST)}`);

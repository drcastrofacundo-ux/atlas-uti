import atlasRaw from './generated/atlas.json';
import type { AtlasPublico, ModuloConfig } from '../types/atlas';

export const atlas = atlasRaw as AtlasPublico;

export function infoModulo(id: string): ModuloConfig | undefined {
  return atlas.modulos[id];
}

/** Módulos de la config con simulador, en orden, para el menú lateral. */
export function modulosConSimulador(): Array<{ id: string; info: ModuloConfig }> {
  return Object.entries(atlas.modulos)
    .filter(([, info]) => info.publicado && info.simulador)
    .map(([id, info]) => ({ id, info }));
}

/// <reference types="vite/client" />
import { describe, it, expect } from 'vitest';

interface ConfigLite {
  modulos: Record<string, { simulador?: string | null }>;
  visuales?: string[];
}

const configs = import.meta.glob<ConfigLite>('../../../../atlas/*/atlas.config.json', { eager: true, import: 'default' });
const simuladores = import.meta.glob<{ simuladores: Record<string, unknown> }>('../../../../atlas/*/simuladores/index.ts');
const visuales = import.meta.glob<{ visuales: Record<string, unknown> }>('../../../../atlas/*/visuales/index.ts');

const idAtlas = (ruta: string) => ruta.split('/atlas/')[1].split('/')[0];
// Las carpetas que empiezan con "_" son pruebas locales (no están en git ni se publican).
const rutas = Object.keys(configs).filter((r) => !idAtlas(r).startsWith('_'));

describe('registros de cada atlas contra su atlas.config.json', () => {
  it('hay al menos un atlas', () => {
    expect(rutas.length).toBeGreaterThan(0);
  });

  for (const rutaConfig of rutas) {
    const id = idAtlas(rutaConfig);
    const config = configs[rutaConfig];
    const base = rutaConfig.replace('atlas.config.json', '');

    it(`${id}: simuladores/index.ts tiene exactamente los módulos con "simulador" en la config`, async () => {
      const cargar = simuladores[`${base}simuladores/index.ts`];
      expect(cargar, `${id}: falta simuladores/index.ts`).toBeTypeOf('function');
      const { simuladores: registro } = await cargar();
      const declarados = Object.entries(config.modulos)
        .filter(([, m]) => Boolean(m.simulador))
        .map(([k]) => k)
        .sort();
      expect(Object.keys(registro).sort()).toEqual(declarados);
      for (const componente of Object.values(registro)) expect(typeof componente).toBe('function');
    });

    it(`${id}: visuales/index.ts tiene exactamente los "visuales" de la config`, async () => {
      const declarados = [...(config.visuales ?? [])].sort();
      const cargar = visuales[`${base}visuales/index.ts`];
      if (!cargar) {
        expect(declarados).toEqual([]);
        return;
      }
      const { visuales: registro } = await cargar();
      expect(Object.keys(registro).sort()).toEqual(declarados);
      for (const componente of Object.values(registro)) expect(typeof componente).toBe('function');
    });
  }
});

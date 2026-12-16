import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validarConfig, cargarConfig, configPublica } from './atlasConfig.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '__fixtures__', 'atlas-prueba');

describe('atlasConfig', () => {
  it('carga el atlas de prueba sin errores', () => {
    const config = cargarConfig(DIR);
    expect(config.id).toBe('prueba');
    expect(Object.keys(config.modulos)).toEqual(['X01', 'X02', 'X03']);
  });

  it('junta todos los errores en vez de cortar en el primero', () => {
    const errores = validarConfig({ colorPrincipal: 'verde', ejes: [], modulos: { a1: { eje: 'nada' } } });
    expect(errores).toContain('falta el campo "nombre"');
    expect(errores).toContain('colorPrincipal tiene que ser #RRGGBB');
    expect(errores).toContain('id de módulo inválido: a1');
    expect(errores).toContain('a1: eje "nada" no existe');
    expect(errores).toContain('a1: falta "publicado" (true/false)');
  });

  it('publico es opcional pero, si está, tiene que ser texto', () => {
    const config = cargarConfig(DIR);
    expect(validarConfig({ ...config, publico: 'Guardia, UTI y PFO' })).toEqual([]);
    expect(validarConfig({ ...config, publico: 42 })).toContain('"publico" tiene que ser texto');
    expect(validarConfig({ ...config, publico: '  ' })).toContain('"publico" tiene que ser texto');
  });

  it('el módulo de entrenamiento tiene que existir', () => {
    const config = cargarConfig(DIR);
    expect(validarConfig({ ...config, moduloEntrenamiento: 'Z99' })).toContain(
      'moduloEntrenamiento Z99 no está en modulos'
    );
  });

  it('la config pública no lleva búsquedas de PubMed ni de Gmail', () => {
    const pub = configPublica(cargarConfig(DIR));
    expect(pub.pubmed).toBeUndefined();
    expect(pub.gmail).toBeUndefined();
    expect(pub.nombre).toBe('Atlas de Prueba');
  });

  it('simulador es opcional pero, si está, tiene que ser texto o null', () => {
    const config = cargarConfig(DIR);
    const con = (valor) => ({ ...config, modulos: { ...config.modulos, X01: { ...config.modulos.X01, simulador: valor } } });
    expect(validarConfig(con('Simulador uno'))).toEqual([]);
    expect(validarConfig(con(null))).toEqual([]);
    expect(validarConfig(con(3))).toEqual(['X01: "simulador" tiene que ser texto o null']);
    expect(validarConfig(con('  '))).toEqual(['X01: "simulador" tiene que ser texto o null']);
  });

  it('visuales es una lista opcional de ids en minúscula con guiones, que no choquen con el motor', () => {
    const config = cargarConfig(DIR);
    expect(validarConfig({ ...config, visuales: ['conduccion', 'potencial-accion'] })).toEqual([]);
    expect(validarConfig({ ...config, visuales: ['conduccion', 'Mal_Id', 'ecg'] })).toEqual([
      'visual con id inválido: Mal_Id',
      'visual "ecg" choca con un visual del motor',
    ]);
    expect(validarConfig({ ...config, visuales: 'conduccion' })).toEqual(['"visuales" tiene que ser una lista']);
  });
});

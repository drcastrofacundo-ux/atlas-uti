import { describe, it, expect } from 'vitest';
import { validarAtlas } from './validarAtlas.mjs';

const config = {
  moduloEntrenamiento: 'X02',
  modulos: {
    X01: { publicado: true },
    X02: { publicado: true },
    X03: { publicado: false },
  },
};

const sano = (id, extra = {}) => ({
  modulo: {
    id,
    capaBaseMd: 'base',
    referenciasMd: 'refs',
    mcqs: [{ id: `${id}-Q1`, justificacion: 'porque' }],
    citas: { verificadas: 1, pendientes: 0 },
    ...extra,
  },
  control: { preguntasEscritas: 1, pmids: ['12345678'] },
});

describe('validarAtlas', () => {
  it('un atlas sano no tiene errores ni avisos', () => {
    expect(validarAtlas(config, [sano('X01'), sano('X02')])).toEqual({ errores: [], avisos: [] });
  });

  it('falta el archivo de un módulo publicado; el no publicado no importa', () => {
    expect(validarAtlas(config, [sano('X02')]).errores).toEqual(['X01: está publicado pero no tiene archivo']);
  });

  it('archivo de un módulo que no está en la config', () => {
    expect(validarAtlas(config, [sano('X01'), sano('X02'), sano('X09')]).errores).toContain(
      'X09: el archivo existe pero el módulo no está en atlas.config.json'
    );
  });

  it('pregunta descartada por formato, sin justificación, y PMID imposible', () => {
    const roto = sano('X01', { mcqs: [{ id: 'X01-Q1', justificacion: '' }] });
    roto.control = { preguntasEscritas: 2, pmids: ['123456789'] };
    const { errores } = validarAtlas(config, [roto, sano('X02')]);
    expect(errores).toEqual([
      'X01: hay 2 preguntas escritas pero solo 1 con formato válido (5 opciones y respuesta)',
      'X01-Q1: falta la justificación',
      'X01: PMID imposible 123456789',
    ]);
  });

  it('Capa Base y Referencias obligatorias salvo en el módulo de entrenamiento', () => {
    const { errores } = validarAtlas(config, [
      sano('X01', { capaBaseMd: '', referenciasMd: '' }),
      sano('X02', { capaBaseMd: '' }),
    ]);
    expect(errores).toEqual(['X01: falta la Capa Base', 'X01: faltan las Referencias']);
  });

  it('citas pendientes y módulo sin preguntas son avisos', () => {
    const sinNada = sano('X01', { mcqs: [], citas: { verificadas: 0, pendientes: 3 } });
    sinNada.control.preguntasEscritas = 0;
    expect(validarAtlas(config, [sinNada, sano('X02')]).avisos).toEqual([
      'X01: 3 cita(s) pendiente(s) de verificar',
      'X01: no tiene preguntas',
    ]);
  });

  it('piloto_fase2 en el .md es un aviso: el simulador se declara en la config', () => {
    const conPiloto = sano('X01', { pilotoFase2: true });
    expect(validarAtlas(config, [conPiloto, sano('X02')]).avisos).toContain(
      'X01: "piloto_fase2" del .md se ignora; el simulador se declara con "simulador" en atlas.config.json'
    );
  });

  it('visuales: un bloque desconocido o roto en un módulo publicado es error', () => {
    const conVisual = sano('X01', {
      capaBaseMd: 'base\n```visual\n{ "tipo": "nada" }\n```',
      capaFronteraMd: '```visual\n{ "tipo": "ecg", "ritmo": "fa" }\n```',
    });
    expect(validarAtlas({ ...config, visuales: [] }, [conVisual, sano('X02')]).errores).toEqual([
      'X01 (Capa Base) línea 2 de la sección: visual desconocido "nada"',
    ]);
    expect(validarAtlas({ ...config, visuales: ['nada'] }, [conVisual, sano('X02')]).errores).toEqual([]);
  });

  it('visuales: JSON roto dentro de un módulo es error con sección y línea de la sección', () => {
    const roto = sano('X01', { mitosMd: 'a\n```visual\n{ x }\n```' });
    const [e] = validarAtlas(config, [roto, sano('X02')]).errores;
    expect(e).toMatch(/^X01 \(Mitos\) línea 2 de la sección: JSON inválido/);
  });
});

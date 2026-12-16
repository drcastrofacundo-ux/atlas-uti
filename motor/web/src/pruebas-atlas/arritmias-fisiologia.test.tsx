/// <reference types="vite/client" />
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import a01Crudo from '../../../../atlas/arritmias/modulos/A01-electrofisiologia-lectura-ritmo.md?raw';
import { LATIDO_BASE as l } from '../../../../atlas/arritmias/visuales/comun';
import {
  enPeriodoRefractario,
  enPeriodoRefractarioAbsoluto,
  enPeriodoRefractarioRelativo,
  etapaConduccion,
  faseEn,
  potencialAccion,
  tiempoDeEtapa,
  type EtapaConduccion,
} from '../../../../atlas/arritmias/visuales/tiempos';
import { PASOS_CONDUCCION, TEXTOS_PA } from '../../../../atlas/arritmias/visuales/textos';
import { PotencialAccion } from '../../../../atlas/arritmias/visuales/PotencialAccion';
import { Conduccion } from '../../../../atlas/arritmias/visuales/Conduccion';

const a01 = a01Crudo.replace(/\r\n/g, '\n');

describe('latido base', () => {
  it('es el sinusal del generador: P 140, QRS 300, QT 380, T 150 ms', () => {
    expect(l.inicioP).toBe(140);
    expect(l.inicioQrs).toBe(300);
    expect(l.qtMs).toBe(380);
    expect(l.tMs).toBe(150);
  });
});

describe('potencial de acción', () => {
  it('fase 4 antes del QRS, 0 al empezar, 1, 2 en la meseta, 3 durante la T, 4 al terminar la T', () => {
    expect(faseEn(299, l)).toBe(4);
    expect(faseEn(300, l)).toBe(0);
    expect(faseEn(315, l)).toBe(1);
    expect(faseEn(400, l)).toBe(2);
    expect(faseEn(600, l)).toBe(3);
    expect(faseEn(680, l)).toBe(4);
  });

  it('voltaje: reposo -90, pico +20, y vuelve a -90 al final de la T', () => {
    expect(potencialAccion(250, l)).toBe(-90);
    expect(potencialAccion(310, l)).toBe(20);
    expect(potencialAccion(679.9, l)).toBeCloseTo(-90, 0);
    expect(potencialAccion(680, l)).toBe(-90);
  });

  it('período refractario mientras dura el potencial', () => {
    expect(enPeriodoRefractario(299, l)).toBe(false);
    expect(enPeriodoRefractario(450, l)).toBe(true);
    expect(enPeriodoRefractario(700, l)).toBe(false);
  });

  it('absoluto desde el QRS hasta -60 mV; relativo desde ahí hasta el final de la T; nunca los dos', () => {
    expect(enPeriodoRefractarioAbsoluto(299, l)).toBe(false);
    expect(enPeriodoRefractarioAbsoluto(450, l)).toBe(true);
    expect(enPeriodoRefractarioRelativo(450, l)).toBe(false);
    expect(enPeriodoRefractarioAbsoluto(650, l)).toBe(false);
    expect(enPeriodoRefractarioRelativo(650, l)).toBe(true);
    expect(enPeriodoRefractarioRelativo(679, l)).toBe(true);
    expect(enPeriodoRefractarioRelativo(680, l)).toBe(false);
    for (let t = 0; t < 1100; t += 5) {
      expect(enPeriodoRefractarioAbsoluto(t, l) && enPeriodoRefractarioRelativo(t, l)).toBe(false);
      expect(enPeriodoRefractario(t, l)).toBe(enPeriodoRefractarioAbsoluto(t, l) || enPeriodoRefractarioRelativo(t, l));
    }
    // el límite es el voltaje: en el último instante absoluto el potencial todavía está por encima de -60 mV
    let ultimo = 300;
    for (let t = 300; t < 680; t++) if (enPeriodoRefractarioAbsoluto(t, l)) ultimo = t;
    expect(potencialAccion(ultimo, l)).toBeGreaterThanOrEqual(-60);
    expect(potencialAccion(ultimo + 2, l)).toBeLessThan(-59);
  });
});

describe('conducción', () => {
  it('en orden: NSA, aurículas, NAV-His, ramas-Purkinje, reposo', () => {
    expect(etapaConduccion(100, l)).toBe('reposo');
    expect(etapaConduccion(145, l)).toBe('nsa');
    expect(etapaConduccion(200, l)).toBe('auriculas');
    expect(etapaConduccion(260, l)).toBe('nav-his');
    expect(etapaConduccion(320, l)).toBe('ramas-purkinje');
    expect(etapaConduccion(500, l)).toBe('reposo');
  });

  it('tiempoDeEtapa cae dentro de su etapa', () => {
    for (const e of ['nsa', 'auriculas', 'nav-his', 'ramas-purkinje'] as EtapaConduccion[]) {
      expect(etapaConduccion(tiempoDeEtapa(e, l), l)).toBe(e);
    }
  });
});

describe('los textos salen de A01', () => {
  it('leyenda del potencial de acción (salvo la descripción del dibujo)', () => {
    for (const { texto, deA01 } of TEXTOS_PA.leyenda) if (deA01) expect(a01).toContain(texto);
  });

  it('la leyenda del sombreado relativo es la oración nueva de A01 (R sobre T)', () => {
    const rel = TEXTOS_PA.leyenda.find((f) => f.fase.includes('claro'));
    expect(rel?.deA01).toBe(true);
    expect(rel?.texto).toContain('período refractario relativo');
    expect(rel?.texto).toContain('R sobre T');
  });

  it('"no puede volver a excitarse" solo en la leyenda del sombreado oscuro (absoluto)', () => {
    const con = TEXTOS_PA.leyenda.filter((f) => f.texto.includes('no puede volver a excitarse'));
    expect(con).toHaveLength(1);
    expect(con[0].fase).toContain('oscuro');
  });

  it('los cuatro pasos son las filas de la tabla de conducción de 1.1', () => {
    expect(PASOS_CONDUCCION).toHaveLength(4);
    for (const p of PASOS_CONDUCCION) expect(a01).toContain(`| ${p.estructura} | ${p.queHace} | ${p.ecg} |`);
  });
});

describe('render', () => {
  it('PotencialAccion: figura accesible, refractario, leyenda y controles', () => {
    const html = renderToStaticMarkup(<PotencialAccion spec={{ tipo: 'potencial-accion' }} />);
    expect(html).toContain('role="img"');
    expect(html).toContain(`aria-label="${TEXTOS_PA.alt}"`);
    expect(html).toContain('período refractario absoluto');
    expect(html).toContain('período refractario relativo');
    expect(html).toContain('Controles de la animación');
  });

  it('PotencialAccion: rótulos de las fases 0 a 4, dos bandas y las dos leyendas', () => {
    const html = renderToStaticMarkup(<PotencialAccion spec={{ tipo: 'potencial-accion' }} />);
    for (const f of ['0', '1', '2', '3', '4']) expect(html).toContain(`class="pa-fase">${f}</text>`);
    expect(html).toContain('pa-refractario-abs');
    expect(html).toContain('pa-refractario-rel');
    for (const { fase, texto } of TEXTOS_PA.leyenda) {
      expect(html).toContain(fase);
      expect(html).toContain(texto);
    }
  });

  it('Conduccion: corazón, cuatro pasos con su botón y etapa inicial en reposo', () => {
    const html = renderToStaticMarkup(<Conduccion spec={{ tipo: 'conduccion' }} />);
    expect(html).toContain('data-etapa="reposo"');
    expect(html).toContain('NAV y haz de His');
    expect(html.match(/Ver este paso/g)).toHaveLength(4);
    expect(html).toContain('role="img"');
  });
});

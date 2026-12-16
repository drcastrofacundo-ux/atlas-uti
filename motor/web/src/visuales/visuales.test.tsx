import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { avanzarReloj, debeReproducir } from './useAnimacion';
import { TiraEcg, descripcionTira } from './ecg/TiraEcg';
import { Visual } from './Visual';
import { VisualesProvider } from './VisualesContext';
import type { ComponenteVisual } from './tipos';

describe('reloj y reproducción', () => {
  it('avanzarReloj escala por la velocidad, da la vuelta al ciclo y no salta más de 100 ms', () => {
    expect(avanzarReloj(0, 16, 1, 1000)).toBe(16);
    expect(avanzarReloj(0, 16, 0.5, 1000)).toBe(8);
    expect(avanzarReloj(990, 20, 1, 1000)).toBe(10);
    expect(avanzarReloj(0, 5000, 1, 1000)).toBe(100);
  });

  it('debeReproducir: la elección del usuario manda; si no eligió, autoplay salvo movimiento reducido', () => {
    expect(debeReproducir(null, true, false)).toBe(true);
    expect(debeReproducir(null, true, true)).toBe(false);
    expect(debeReproducir(null, false, false)).toBe(false);
    expect(debeReproducir(true, true, true)).toBe(true);
    expect(debeReproducir(false, true, false)).toBe(false);
  });
});

describe('TiraEcg', () => {
  it('dibuja papel milimetrado (1 mm y 5 mm) en mm reales y trae texto alternativo', () => {
    const html = renderToStaticMarkup(<TiraEcg ritmo="sinusal" />);
    expect(html).toContain('role="img"');
    expect(html).toContain(`aria-label="${descripcionTira('sinusal', 75)}"`);
    expect(html).toContain('viewBox="0 0 150 30"');
    expect(html).toContain('width="1" height="1"');
    expect(html).toContain('width="5" height="5"');
    expect(html).toContain('Trazado dibujado por el atlas, no es un ECG real');
    expect(html).not.toContain('PR 160 ms');
  });

  it('con calibres muestra PR, QRS y RR en ms', () => {
    const html = renderToStaticMarkup(<TiraEcg ritmo="sinusal" calibres />);
    expect(html).toContain('PR 160 ms');
    expect(html).toContain('QRS 90 ms');
    expect(html).toContain('RR 800 ms');
    expect(html).toContain('aria-pressed="true"');
  });

  it('animada muestra los controles; quieta no', () => {
    expect(renderToStaticMarkup(<TiraEcg ritmo="fa" animar />)).toContain('Controles de la animación');
    expect(renderToStaticMarkup(<TiraEcg ritmo="fa" />)).not.toContain('Controles de la animación');
  });

  it('el texto alternativo suma la FC calculada si hay latidos', () => {
    expect(descripcionTira('fv', null)).toBe('Tira dibujada: ondulación caótica sin QRS reconocibles.');
    expect(descripcionTira('sinusal', 75)).toContain('FC calculada sobre el trazado: 75 por minuto.');
  });
});

describe('Visual', () => {
  it('ecg del motor, visual del atlas por el contexto y aviso para lo desconocido', () => {
    const Falso: ComponenteVisual = ({ spec }) => <p>{`atlas:${spec.tipo}`}</p>;
    const html = renderToStaticMarkup(
      <VisualesProvider visuales={{ falso: Falso }}>
        <Visual spec={{ tipo: 'falso' }} />
        <Visual spec={{ tipo: 'nada' }} />
        <Visual spec={{ tipo: 'ecg', ritmo: 'fa' }} />
        <Visual spec={{ tipo: 'ecg', ritmo: 'bav3' }} />
      </VisualesProvider>
    );
    expect(html).toContain('atlas:falso');
    expect(html).toContain('No se encontró el visual');
    expect(html).toContain('ecg-svg');
    expect(html).toContain('Ritmo de ECG desconocido');
    expect(html.match(/role="alert"/g)).toHaveLength(2);
  });

  it('un tipo heredado de Object.prototype ("toString") da el aviso y no rompe', () => {
    const html = renderToStaticMarkup(
      <VisualesProvider visuales={{}}>
        <Visual spec={{ tipo: 'toString' }} />
      </VisualesProvider>
    );
    expect(html).toContain('No se encontró el visual');
  });

  it('la tira de ECG es una región enfocable con nombre', () => {
    const html = renderToStaticMarkup(<TiraEcg ritmo="sinusal" />);
    expect(html).toContain('class="ecg-scroll" tabindex="0" role="region" aria-label="Tira de ECG, desplazable"');
  });
});

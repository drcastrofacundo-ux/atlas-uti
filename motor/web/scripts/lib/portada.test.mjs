import { describe, it, expect } from 'vitest';
import { renderPortada } from './portada.mjs';

const uno = { id: 'arritmias', nombre: 'Arritmias Atlas UTI', descripcion: 'Agudas & UTI <guardia>', colorPrincipal: '#FF5C7A', modulosPublicados: 1, modulosTotales: 13 };

describe('renderPortada', () => {
  const html = renderPortada([uno]);
  it('enlaza cada atlas a su carpeta', () => {
    expect(html).toContain('href="./arritmias/"');
    expect(html).toContain('1 de 13 módulos');
  });
  it('escapa el HTML de los textos', () => {
    expect(html).toContain('Agudas &amp; UTI &lt;guardia&gt;');
  });
  it('queda fuera de buscadores', () => {
    expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
  });
});

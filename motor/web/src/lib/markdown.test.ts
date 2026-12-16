import { describe, it, expect } from 'vitest';
import { renderMarkdownHtml, segmentarMarkdown } from './markdown';

describe('renderMarkdownHtml', () => {
  it('recuadro NUNCA con su título y sin el marcador', () => {
    const html = renderMarkdownHtml('> [!NUNCA]\n> Nunca verapamilo en QRS ancho.');
    expect(html).toContain('<aside class="callout callout-nunca" role="note" aria-label="Nunca">');
    expect(html).toContain('<p class="callout-titulo">Nunca</p>');
    expect(html).toContain('<p>Nunca verapamilo en QRS ancho.</p>');
    expect(html).not.toContain('[!NUNCA]');
    expect(html).not.toContain('<blockquote>');
  });

  it('recuadro PERLA con una línea en blanco después del marcador, y OJO en la misma línea', () => {
    const perla = renderMarkdownHtml('> [!PERLA]\n>\n> Texto.');
    expect(perla).toContain('callout-perla');
    expect(perla).toContain('<p>Texto.</p>');
    expect(perla).not.toContain('<p></p>');
    const ojo = renderMarkdownHtml('> [!OJO] Mirá al paciente.');
    expect(ojo).toContain('callout-ojo');
    expect(ojo).toContain('<p>Mirá al paciente.</p>');
  });

  it('un blockquote común sigue siendo blockquote', () => {
    expect(renderMarkdownHtml('> Cita común')).toContain('<blockquote>');
  });

  it('las tablas quedan envueltas para desplazarse', () => {
    const html = renderMarkdownHtml('| a | b |\n|---|---|\n| 1 | 2 |');
    expect(html).toMatch(/<div class="tabla-scroll" role="region" tabindex="0" aria-label="[^"]+"><table>/);
    expect(html).toContain('</table></div>');
  });

  it('KaTeX y los enlaces internos siguen como antes', () => {
    expect(renderMarkdownHtml('$x^2$')).toContain('katex');
    expect(renderMarkdownHtml('[M05](file:///C:/x/M05-algo.md)')).toContain('href="#module-M05"');
  });
});

describe('segmentarMarkdown desde la web', () => {
  it('es el mismo parser de la validación', () => {
    expect(segmentarMarkdown('A\n```visual\n{"tipo":"ecg","ritmo":"fa"}\n```').map((s) => s.tipo)).toEqual(['md', 'visual']);
  });
});

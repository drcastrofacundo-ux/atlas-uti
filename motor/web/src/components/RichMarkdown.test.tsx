import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { RichMarkdown } from './RichMarkdown';
import { VisualesProvider } from '../visuales/VisualesContext';
import type { ComponenteVisual } from '../visuales/tipos';

describe('RichMarkdown', () => {
  it('monta cada visual en su lugar del texto', () => {
    const Conduccion: ComponenteVisual = () => <p>diagrama-de-conduccion</p>;
    const md = [
      'Texto antes',
      '',
      '```visual',
      '{ "tipo": "ecg", "ritmo": "sinusal" }',
      '```',
      '',
      'Texto en el medio',
      '',
      '```visual',
      '{ "tipo": "conduccion" }',
      '```',
      '',
      'Texto después',
    ].join('\n');
    const html = renderToStaticMarkup(
      <VisualesProvider visuales={{ conduccion: Conduccion }}>
        <RichMarkdown markdown={md} />
      </VisualesProvider>
    );
    const orden = ['Texto antes', 'ecg-svg', 'Texto en el medio', 'diagrama-de-conduccion', 'Texto después'].map((s) =>
      html.indexOf(s)
    );
    expect(orden.every((i) => i >= 0)).toBe(true);
    expect([...orden].sort((a, b) => a - b)).toEqual(orden);
    expect(html).not.toContain('"tipo"');
  });

  it('un bloque roto se ve como aviso, no en blanco', () => {
    const html = renderToStaticMarkup(<RichMarkdown markdown={'```visual\n{ roto }\n```'} />);
    expect(html).toContain('role="alert"');
    expect(html).toContain('Bloque visual con error');
  });
});

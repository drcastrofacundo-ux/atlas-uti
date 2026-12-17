import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AuditView } from './AuditView';
import type { AtlasModule, AuditEntry } from '../types/atlas';

const modulo = (id: string, v: number, refs: AtlasModule['referencias']): AtlasModule =>
  ({
    id,
    slug: `${id}-x`,
    fileName: `${id}-x.md`,
    titulo: `Módulo ${id}`,
    citas: { verificadas: v, pendientes: refs.filter((r) => r.estado === 'pendiente').length },
    referencias: refs,
  }) as unknown as AtlasModule;

const A01 = modulo('A01', 5, [
  { pmid: '111', doi: null, estado: 'verificada', texto: 'Uno. PMID 111 [verificada]' },
  { pmid: '222', doi: null, estado: 'pendiente', texto: 'Dos pendiente. PMID 222' },
  { pmid: null, doi: '10.1000/zz', estado: 'pendiente', texto: 'Tres. DOI 10.1000/zz' },
]);

const mito: AuditEntry = {
  numero: 1,
  fuenteError: 'Fuente X',
  afirmacionErronea: 'Dato viejo',
  correccionVerificada: 'Dato nuevo',
  modulos: ['A01'],
};

describe('AuditView', () => {
  it('muestra el estado de las citas con los conteos y las referencias pendientes', () => {
    const html = renderToStaticMarkup(<AuditView entries={[mito]} modules={[A01]} onNavigateModule={() => {}} />);
    expect(html).toContain('Estado de las citas');
    expect(html).toContain('A01');
    expect(html).toContain('5 verificadas');
    expect(html).toContain('2 pendientes');
    expect(html).toContain('Dos pendiente');
    expect(html).toContain('https://pubmed.ncbi.nlm.nih.gov/222/');
    expect(html).not.toContain('Uno. PMID 111');
  });

  it('usa textos genéricos', () => {
    const html = renderToStaticMarkup(<AuditView entries={[mito]} modules={[A01]} onNavigateModule={() => {}} />);
    expect(html).toContain('Auditoría del atlas: qué está verificado contra la fuente y qué no, y los mitos que el atlas corrige.');
    expect(html).toContain('Filtrar (texto, PMID, módulo)');
    for (const prohibido of ['NotebookLM', 'OPTPRESS', 'sepsis', 'Sepsis']) expect(html).not.toContain(prohibido);
  });

  it('con la matriz de mitos vacía avisa y mantiene el panel de citas', () => {
    const html = renderToStaticMarkup(<AuditView entries={[]} modules={[A01]} onNavigateModule={() => {}} />);
    expect(html).toContain('Todavía no hay mitos registrados para este atlas');
    expect(html).toContain('Estado de las citas');
  });

  it('si el filtro oculta todos los mitos avisa', () => {
    const html = renderToStaticMarkup(<AuditView entries={[mito]} modules={[A01]} onNavigateModule={() => {}} initialQuery="zzzz" />);
    expect(html).toContain('Sin resultados para ese filtro');
  });
});

import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { LivingEvidenceData } from '../types/atlas';

vi.mock('../data/atlas', () => ({
  atlas: {
    nombre: 'Atlas X',
    nombreCorto: 'Atlas X',
    descripcion: 'Descripcion',
    publico: '',
    ejes: [],
    modulos: { A01: { publicado: true, corto: 'Uno', eje: 'e1' } },
    moduloEntrenamiento: 'A01',
  },
  infoModulo: () => undefined,
  modulosConSimulador: () => [],
}));

import { DashboardView } from './DashboardView';

const vacia: LivingEvidenceData = {
  ultima_actualizacion: null,
  radars_procesados: 0,
  rango_fechas: { desde: null, hasta: null },
  total_entradas: 0,
  omitidas_solo_cardiologia: 0,
  conteo_por_modulo: {},
  chequeo_pubmed: null,
  entradas: [],
};

const stats = {
  totalMcqs: 0,
  correctMcqs: 0,
  totalFlashcards: 0,
  masteredFlashcards: 0,
  totalCases: 0,
  reviewedCases: 0,
  globalPct: 0,
  rank: 'R1',
  perModule: {},
};

const render = (evidencia: LivingEvidenceData) =>
  renderToStaticMarkup(
    <DashboardView
      modules={[]}
      evidencia={evidencia}
      auditCount={0}
      stats={stats}
      onOpenModule={() => {}}
      onOpenEvidence={() => {}}
      onOpenAudit={() => {}}
      onOpenSearch={() => {}}
    />,
  );

describe('DashboardView · Evidencia Viva vacía', () => {
  it('muestra texto de estado vacío y oculta el botón "Ver los 0 artículos"', () => {
    const html = render(vacia);
    expect(html).toContain('Todavía no hay artículos aprobados para este atlas.');
    expect(html).not.toContain('Ver los 0 artículos');
  });

  it('el icono Radar no usa un color hexadecimal fijo', () => {
    expect(render(vacia)).not.toContain('#9A87F5');
  });
});

import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { LivingEvidenceData, LivingEvidenceEntry } from '../types/atlas';

vi.mock('../data/atlas', () => ({
  atlas: { nombreCorto: 'Atlas X', modulos: { A01: { publicado: true } } },
}));

import { LivingEvidenceView } from './LivingEvidenceView';

const entrada = {
  id: 'e1',
  fecha_radar: '2026-12-01',
  fechas_radar: ['2026-12-01'],
  titulo: 'Un ensayo nuevo',
  cita: 'Autor. Revista 2026.',
  pmid: '12345',
  doi: null,
  resultado_clave: 'Resultado',
  limitaciones: '',
  impacto_uti: 'Impacto',
  no_sobreinterpretar: 'Cuidado',
  senal_practica: false,
  es_alerta_metodologica: false,
  modulos: ['A01'],
} as unknown as LivingEvidenceEntry;

const datos = (entradas: LivingEvidenceEntry[]): LivingEvidenceData => ({
  ultima_actualizacion: entradas.length ? '2026-12-01' : null,
  radars_procesados: 3,
  rango_fechas: entradas.length ? { desde: '2026-11-01', hasta: '2026-12-01' } : { desde: null, hasta: null },
  total_entradas: entradas.length,
  omitidas_solo_cardiologia: 4,
  conteo_por_modulo: { A01: entradas.length },
  chequeo_pubmed: null,
  entradas,
});

const render = (d: LivingEvidenceData) =>
  renderToStaticMarkup(<LivingEvidenceView data={d} onNavigateModule={() => {}} />);

const PROHIBIDAS = ['Radar Bibliográfico', 'entregas semanales', 'cardiológicos', 'sepsis', 'Sepsis', 'NotebookLM'];

describe('LivingEvidenceView', () => {
  it('con una entrada: textos genéricos y fecha de la última incorporación', () => {
    const html = render(datos([entrada]));
    expect(html).toContain('Evidencia Viva · artículos nuevos revisados');
    expect(html).toContain('Cada uno dice qué cambia y qué no sobreinterpretar.');
    expect(html).toContain('Última incorporación: 2026-12-01');
    expect(html).toContain('Un ensayo nuevo');
    for (const p of PROHIBIDAS) expect(html).not.toContain(p);
  });

  it('sin entradas: estado vacío y sin fecha', () => {
    const html = render(datos([]));
    expect(html).toContain('Todavía no hay artículos aprobados para este atlas. Los candidatos se revisan antes de publicarse.');
    expect(html).not.toContain('Última incorporación');
    for (const p of PROHIBIDAS) expect(html).not.toContain(p);
  });
});

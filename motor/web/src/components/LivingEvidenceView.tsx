import React, { useMemo, useState } from 'react';
import { AlertOctagon, ExternalLink, Radar, Search, Sparkles } from 'lucide-react';
import type { LivingEvidenceData } from '../types/atlas';
import { RichMarkdown } from './RichMarkdown';
import { atlas } from '../data/atlas';

interface LivingEvidenceViewProps {
  data: LivingEvidenceData;
  initialModuleFilter?: string;
  onNavigateModule: (moduleId: string) => void;
}

export const LivingEvidenceView: React.FC<LivingEvidenceViewProps> = ({
  data,
  initialModuleFilter = 'ALL',
  onNavigateModule,
}) => {
  const [query, setQuery] = useState('');
  const [modFilter, setModFilter] = useState(initialModuleFilter);
  const [flagFilter, setFlagFilter] = useState<'all' | 'senal' | 'alerta'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.entradas.filter((e) => {
      if (modFilter !== 'ALL' && !e.modulos.includes(modFilter)) return false;
      if (flagFilter === 'senal' && !e.senal_practica) return false;
      if (flagFilter === 'alerta' && !e.es_alerta_metodologica) return false;
      if (!q) return true;
      const haystack = `${e.titulo} ${e.cita} ${e.resultado_clave} ${e.impacto_uti} ${e.no_sobreinterpretar} ${e.pmid ?? ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [data.entradas, query, modFilter, flagFilter]);

  const ultimaIncorporacion =
    data.entradas.length > 0 ? (data.rango_fechas.hasta ?? data.ultima_actualizacion) : null;

  const moduleKeys = Object.entries(atlas.modulos)
    .filter(([id, info]) => info.publicado || (data.conteo_por_modulo[id] ?? 0) > 0)
    .map(([id]) => id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header & Actualización Automática */}
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div className="eyebrow" style={{ color: 'var(--gag)' }}>
              Evidencia Viva · artículos nuevos revisados
            </div>
            <h1 className="font-display" style={{ margin: '4px 0 6px', fontSize: 26 }}>
              Evidencia Viva · {atlas.nombreCorto} ({data.total_entradas} {data.total_entradas === 1 ? 'artículo' : 'artículos'})
            </h1>
            <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 13.5, maxWidth: '72ch' }}>
              Artículos recientes que encontró el barrido de PubMed y los avisos de revistas, resumidos a partir del abstract y revisados antes de entrar. Cada uno dice qué cambia y qué no sobreinterpretar.
            </p>
            {ultimaIncorporacion && (
              <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 12.5 }}>
                Última incorporación: {ultimaIncorporacion}
              </p>
            )}
          </div>
        </div>

        {/* Barra de filtros */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 0 }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: 10, top: 10, color: 'var(--muted)' }}
            />
            <input
              type="text"
              className="icu-input"
              style={{ paddingLeft: 32 }}
              aria-label="Buscar en Evidencia Viva"
              placeholder="Buscar ensayo, PMID, fármaco, biomarcador..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="icu-select"
            aria-label="Filtrar por módulo"
            style={{ flex: '0 1 200px' }}
            value={modFilter}
            onChange={(e) => setModFilter(e.target.value)}
          >
            <option value="ALL">Todos los módulos ({data.total_entradas})</option>
            {moduleKeys.map((m) => (
              <option key={m} value={m}>
                {m} ({data.conteo_por_modulo[m] ?? 0})
              </option>
            ))}
          </select>

          <div className="pill-switch" style={{ flexWrap: 'wrap', maxWidth: '100%' }}>
            <button type="button" data-active={flagFilter === 'all'} onClick={() => setFlagFilter('all')}>
              Todas ({filtered.length})
            </button>
            <button
              type="button"
              data-active={flagFilter === 'senal'}
              onClick={() => setFlagFilter('senal')}
            >
              <Sparkles size={12} /> Señal Práctica
            </button>
            <button
              type="button"
              data-tone="purple"
              data-active={flagFilter === 'alerta'}
              onClick={() => setFlagFilter('alerta')}
            >
              <AlertOctagon size={12} /> Alerta Metodológica
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Entradas */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {data.entradas.length === 0 && (
          <div className="panel" style={{ color: 'var(--muted)' }}>
            Todavía no hay artículos aprobados para este atlas. Los candidatos se revisan antes de publicarse.
          </div>
        )}
        {filtered.map((entry) => (
          <div key={entry.id} className="panel" style={{ padding: '16px 18px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
                marginBottom: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-cyan">
                  <Radar size={11} /> {entry.fecha_radar}
                </span>
                {entry.pmid && (
                  <a
                    href={`https://pubmed.ncbi.nlm.nih.gov/${entry.pmid}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="badge"
                    style={{ color: 'var(--hyal)' }}
                  >
                    PMID {entry.pmid} <ExternalLink size={10} />
                  </a>
                )}
                {entry.senal_practica && <span className="badge badge-green">SEÑAL PRÁCTICA</span>}
                {entry.es_alerta_metodologica && (
                  <span className="badge badge-red">ALERTA METODOLÓGICA</span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {entry.modulos.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className="btn-preset"
                    style={{ padding: '3px 8px', fontSize: 11 }}
                    onClick={() => onNavigateModule(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <h3 className="font-display" style={{ margin: '4px 0 6px', fontSize: 17 }}>
              {entry.titulo}
            </h3>

            <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 8 }}>
              <RichMarkdown markdown={entry.cita} />
            </div>

            {(entry.tipo_pregunta || entry.poblacion) && (
              <div style={{ fontSize: 13, color: 'var(--ink-2)', marginBottom: 10, display: 'grid', gap: 4 }}>
                {entry.tipo_pregunta && (
                  <div>
                    <strong style={{ color: 'var(--ink)' }}>Pregunta:</strong> {entry.tipo_pregunta}
                  </div>
                )}
                {entry.poblacion && (
                  <div>
                    <strong style={{ color: 'var(--ink)' }}>Población:</strong> {entry.poblacion}
                  </div>
                )}
              </div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 10,
                fontSize: 13,
              }}
            >
              <div
                style={{
                  background: 'var(--bg-2)',
                  border: '1px solid var(--line-soft)',
                  borderRadius: 8,
                  padding: '9px 11px',
                }}
              >
                <div className="eyebrow" style={{ color: 'var(--gag)', marginBottom: 3 }}>
                  Resultado e Impacto UTI
                </div>
                <div style={{ color: 'var(--ink-2)' }}>{entry.resultado_clave}</div>
                {entry.impacto_uti && (
                  <div style={{ color: 'var(--ink)', marginTop: 4 }}>{entry.impacto_uti}</div>
                )}
              </div>

              <div
                style={{
                  background: 'rgba(255, 92, 122, 0.06)',
                  border: '1px solid rgba(255, 92, 122, 0.25)',
                  borderRadius: 8,
                  padding: '9px 11px',
                }}
              >
                <div className="eyebrow" style={{ color: 'var(--alert)', marginBottom: 3 }}>
                  Cómo NO sobreinterpretarlo
                </div>
                <div style={{ color: 'var(--ink-2)' }}>{entry.no_sobreinterpretar}</div>
                {entry.limitaciones && (
                  <div style={{ color: 'var(--muted)', marginTop: 4, fontSize: 12 }}>
                    Límites: {entry.limitaciones}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

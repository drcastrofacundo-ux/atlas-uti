import React, { useMemo, useState } from 'react';
import { ShieldCheck, Search } from 'lucide-react';
import type { AtlasModule, AuditEntry } from '../types/atlas';
import { RichMarkdown } from './RichMarkdown';

interface AuditViewProps {
  entries: AuditEntry[];
  modules: AtlasModule[];
  initialQuery?: string;
  onNavigateModule: (moduleId: string) => void;
}

export const AuditView: React.FC<AuditViewProps> = ({ entries, modules, initialQuery = '', onNavigateModule }) => {
  const [query, setQuery] = useState(initialQuery);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((item) =>
      `${item.fuenteError} ${item.afirmacionErronea} ${item.correccionVerificada} ${item.modulos.join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [entries, query]);

  const pendientesPorModulo = useMemo(() => {
    const q = query.trim().toLowerCase();
    return modules.map((m) => ({
      modulo: m,
      pendientes: (m.referencias ?? []).filter(
        (r) =>
          r.estado === 'pendiente' &&
          (!q || `${r.texto} ${r.pmid ?? ''} ${r.doi ?? ''} ${m.id} ${m.titulo}`.toLowerCase().includes(q))
      ),
    }));
  }, [modules, query]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="panel">
        <div className="eyebrow" style={{ color: 'var(--prot)' }}>
          Control de calidad
        </div>
        <h1 className="font-display" style={{ margin: '4px 0 6px', fontSize: 26 }}>
          Auditoría del atlas
        </h1>
        <p style={{ margin: '0 0 12px', color: 'var(--ink-2)', fontSize: 13.5, maxWidth: '72ch' }}>
          Auditoría del atlas: qué está verificado contra la fuente y qué no, y los mitos que el atlas corrige.
        </p>

        <div style={{ position: 'relative', maxWidth: 420 }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 10, top: 10, color: 'var(--muted)' }}
          />
          <input
            type="text"
            className="icu-input"
            style={{ paddingLeft: 32 }}
            placeholder="Filtrar (texto, PMID, módulo)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="panel" aria-labelledby="estado-citas">
        <h2 id="estado-citas" className="font-display" style={{ margin: '0 0 10px', fontSize: 20 }}>
          Estado de las citas
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {pendientesPorModulo.map(({ modulo: m, pendientes }) => {
            const total = m.citas.verificadas + m.citas.pendientes;
            const pct = total ? Math.round((m.citas.verificadas / total) * 100) : 0;
            return (
              <div key={m.id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <strong>{m.id}</strong>
                  <span style={{ fontSize: 13, color: 'var(--ink-2)' }}>{m.titulo}</span>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                    {m.citas.verificadas} verificadas · {m.citas.pendientes} pendientes
                  </span>
                  <button
                    type="button"
                    className="btn-preset"
                    style={{ padding: '3px 8px', fontSize: 11 }}
                    onClick={() => onNavigateModule(m.id)}
                  >
                    Ir a {m.id}
                  </button>
                </div>
                <div
                  role="img"
                  aria-label={`${pct}% de las citas de ${m.id} verificadas`}
                  style={{ height: 6, borderRadius: 3, background: 'var(--line)', margin: '6px 0', maxWidth: 320 }}
                >
                  <div style={{ width: `${pct}%`, height: '100%', borderRadius: 3, background: 'var(--ok)' }} />
                </div>
                {pendientes.length > 0 && (
                  <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 13, color: 'var(--ink-2)' }}>
                    {pendientes.map((r, i) => (
                      <li key={`${r.pmid ?? r.doi}-${i}`}>
                        <span className="badge badge-amber" style={{ marginRight: 6 }}>pendiente</span>
                        {r.texto}{' '}
                        {r.pmid && (
                          <a
                            href={`https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            PubMed {r.pmid}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {entries.length === 0 && (
          <div className="panel" style={{ color: 'var(--ink-2)' }}>
            Todavía no hay mitos registrados para este atlas
          </div>
        )}
        {entries.length > 0 && filtered.length === 0 && (
          <div className="panel" style={{ color: 'var(--ink-2)' }}>Sin resultados para ese filtro</div>
        )}
        {filtered.map((item) => (
          <div key={item.numero} className="panel" style={{ padding: '14px 18px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
                marginBottom: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-amber">Auditoría #{item.numero}</span>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                  <RichMarkdown markdown={item.fuenteError} />
                </span>
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {item.modulos.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className="btn-preset"
                    style={{ padding: '3px 8px', fontSize: 11 }}
                    onClick={() => onNavigateModule(m)}
                  >
                    Ir a {m}
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
                gap: 12,
              }}
            >
              <div
                style={{
                  background: 'rgba(255, 92, 122, 0.06)',
                  border: '1px solid rgba(255, 92, 122, 0.28)',
                  borderRadius: 8,
                  padding: '9px 12px',
                }}
              >
                <div className="eyebrow" style={{ color: 'var(--alert)', marginBottom: 4 }}>
                  Afirmación errónea o incompleta previa
                </div>
                <RichMarkdown markdown={item.afirmacionErronea} onNavigateModule={onNavigateModule} />
              </div>

              <div
                style={{
                  background: 'rgba(52, 211, 153, 0.06)',
                  border: '1px solid rgba(52, 211, 153, 0.28)',
                  borderRadius: 8,
                  padding: '9px 12px',
                }}
              >
                <div
                  className="eyebrow"
                  style={{ color: 'var(--ok)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 5 }}
                >
                  <ShieldCheck size={12} /> Corrección verificada en fuente primaria
                </div>
                <RichMarkdown markdown={item.correccionVerificada} onNavigateModule={onNavigateModule} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

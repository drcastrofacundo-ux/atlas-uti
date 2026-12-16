import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, XCircle } from 'lucide-react';
import { TiraEcg } from '@motor/visuales/ecg/TiraEcg';
import { generarTira } from '@motor/visuales/ecg/generador';
import { fcPromedio } from '@motor/visuales/ecg/medidas';
import { PREGUNTAS, type IdPregunta } from '../../visuales/cincoPreguntas';
import { CASOS } from './casos';
import { OPCIONES, iniciar, preguntasDelCaso, responder } from './logica';
import './simulador.css';

/** Si el ancho del QRS cambia entre latidos, se muestra el rango y no solo el primero. */
export function pistaQrs(anchos: Array<number | undefined>): string | null {
  const v = anchos.filter((x): x is number => typeof x === 'number').map(Math.round);
  if (v.length === 0) return null;
  const min = Math.min(...v);
  const max = Math.max(...v);
  return min === max ? `En este trazado, el QRS mide ${min} ms.` : `En este trazado, el QRS mide entre ${min} y ${max} ms.`;
}

export const SimuladorCincoPreguntas: React.FC = () => {
  const [indice, setIndice] = useState(0);
  const [estado, setEstado] = useState(iniciar);
  const caso = CASOS[indice];
  const preguntas = preguntasDelCaso(caso);
  const tira = useMemo(() => generarTira(caso.ritmo, { semilla: caso.semilla }), [caso]);
  const idActual = estado.terminado ? null : preguntas[estado.paso];
  const actual = idActual ? PREGUNTAS.find((p) => p.id === idActual) ?? null : null;
  const anterior = estado.ultima ? PREGUNTAS.find((p) => p.id === estado.ultima?.pregunta) ?? null : null;

  const pista = (id: IdPregunta): string | null => {
    const fc = fcPromedio(tira);
    if (id === 'qrs') return pistaQrs(tira.latidos.map((l) => l.qrsMs));
    if (id === 'fc' && fc !== null) return `En este trazado, la FC calculada es de ${fc} por minuto.`;
    return null;
  };

  const elegirCaso = (i: number) => {
    setIndice(i);
    setEstado(iniciar());
  };

  return (
    <div className="panel sim-5p">
      <header>
        <div className="eyebrow">Simulador · A01</div>
        <h2 className="font-display sim-titulo">Las cinco preguntas frente al monitor</h2>
        <p className="sim-intro">
          Elegí un caso, mirá el monitor y contestá en orden. Usá «Medir PR, QRS y RR» debajo del trazado. Lo que dice cada
          devolución sale del texto de A01.
        </p>
      </header>

      <div className="sim-casos" role="group" aria-label="Casos">
        {CASOS.map((c, i) => (
          <button
            key={c.id}
            type="button"
            className="btn-preset sim-caso"
            data-active={i === indice}
            aria-pressed={i === indice}
            onClick={() => elegirCaso(i)}
          >
            {`${i + 1}. ${c.titulo}`}
          </button>
        ))}
      </div>

      <p className="sim-escena">
        <strong>Al lado de la cama: </strong>
        {caso.escena}
      </p>

      <TiraEcg key={caso.id} ritmo={caso.ritmo} semilla={caso.semilla} animar titulo="Monitor" />

      {actual && (
        <section className="sim-pregunta" aria-labelledby="sim-pregunta-titulo">
          <h3 id="sim-pregunta-titulo">{`Pregunta ${actual.numero} de 5: ${actual.pregunta}`}</h3>
          <div className="sim-opciones">
            {OPCIONES[actual.id].map((o) => (
              <button key={o.valor} type="button" className="btn" onClick={() => setEstado((e) => responder(caso, e, o.valor))}>
                {o.etiqueta}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="sim-devolucion" role="status" aria-live="polite">
        {estado.ultima && anterior && (
          <div className={estado.ultima.correcta ? 'sim-ok' : 'sim-no'}>
            <p className="sim-veredicto">
              {estado.ultima.correcta ? <CheckCircle2 size={14} /> : <XCircle size={14} />}{' '}
              {estado.ultima.correcta ? 'Correcto.' : 'No es esa. Mirá el trazado y probá de nuevo.'}
            </p>
            <p>{`${anterior.porque}.`}</p>
            {pista(anterior.id) && <p className="sim-pista">{pista(anterior.id)}</p>}
            <p className="sim-fuente">A01 §1.3</p>
          </div>
        )}
      </div>

      {estado.terminado && (
        <section className="sim-resultado" aria-labelledby="sim-resultado-titulo">
          <h3 id="sim-resultado-titulo">Qué es y qué hacer</h3>
          <p>
            <strong>Qué es: </strong>
            {caso.resultado.queEs}
          </p>
          <p>
            <strong>Conducta: </strong>
            {caso.resultado.conducta}
          </p>
          {caso.resultado.nuncaHacer && (
            <aside className="callout callout-nunca" role="note" aria-label="Nunca">
              <p className="callout-titulo">Nunca</p>
              <p>{caso.resultado.nuncaHacer}</p>
            </aside>
          )}
          <p className="sim-fuente">
            {`Fuente: ${caso.resultado.fuente}. Acertaste ${estado.aciertosPrimerIntento} de ${preguntas.length} al primer intento.`}
          </p>
          <button type="button" className="btn btn-primary" onClick={() => elegirCaso((indice + 1) % CASOS.length)}>
            Siguiente caso <ChevronRight size={14} />
          </button>
        </section>
      )}
    </div>
  );
};

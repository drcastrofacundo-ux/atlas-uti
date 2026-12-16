import type { ComponenteVisual } from '@motor/visuales/tipos';
import { PREGUNTAS } from './cincoPreguntas';

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const CincoPreguntas: ComponenteVisual = ({ spec }) => (
  <figure className="visual visual-flujo">
    <figcaption className="visual-titulo">{typeof spec.titulo === 'string' ? spec.titulo : 'Las cinco preguntas, en orden'}</figcaption>
    <ol className="flujo-5p">
      {PREGUNTAS.map((p) => (
        <li key={p.id} className="flujo-nodo">
          <div className="flujo-pregunta">
            <span className="flujo-num" aria-hidden="true">{p.numero}</span>
            <span>{p.pregunta}</span>
          </div>
          <p className="flujo-porque">{`${p.porque}.`}</p>
          {p.ramas.length > 0 && (
            <ul className="flujo-ramas">
              {p.ramas.map((r) => (
                <li key={r.si}>
                  <strong>{mayuscula(r.si)}</strong>
                  {` → ${r.entonces}`}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  </figure>
);

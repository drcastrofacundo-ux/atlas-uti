import { useMemo, useRef } from 'react';
import type { ComponenteVisual } from '@motor/visuales/tipos';
import { useAnimacion, useReproduccion } from '@motor/visuales/useAnimacion';
import { ControlesAnimacion } from '@motor/visuales/ControlesAnimacion';
import { CICLO_MS, LATIDO_BASE, TIRA_BASE, polilinea, xDe } from './comun';
import { etapaConduccion, tiempoDeEtapa } from './tiempos';
import { PASOS_CONDUCCION } from './textos';

const ANCHO_ECG = 220;

export const Conduccion: ComponenteVisual = ({ spec }) => {
  const l = LATIDO_BASE;
  const figura = useRef<HTMLElement>(null);
  const cursor = useRef<SVGLineElement>(null);
  const rep = useReproduccion(true);
  const puntosEcg = useMemo(() => polilinea(TIRA_BASE.valores, TIRA_BASE.dtMs, ANCHO_ECG, 45, 25), []);

  const dibujar = (t: number) => {
    if (figura.current) figura.current.dataset.etapa = etapaConduccion(t, l);
    const x = xDe(t, ANCHO_ECG).toFixed(1);
    cursor.current?.setAttribute('x1', x);
    cursor.current?.setAttribute('x2', x);
  };

  useAnimacion(figura, dibujar, { activo: rep.reproduciendo, velocidad: rep.velocidad, cicloMs: CICLO_MS });

  return (
    <figure className="visual visual-conduccion" ref={figura} data-etapa="reposo">
      <figcaption className="visual-titulo">{typeof spec.titulo === 'string' ? spec.titulo : 'El orden normal de la conducción'}</figcaption>
      <div className="cond-layout">
        <div>
          <svg
            className="visual-svg"
            viewBox="0 0 220 200"
            role="img"
            aria-label="Corazón esquemático: el impulso nace en el NSA, recorre las aurículas, se frena en el NAV y el haz de His, y baja por las ramas y la red de Purkinje a los ventrículos, en sincronía con la onda P, el intervalo PR y el QRS del latido de abajo."
          >
            <ellipse cx="75" cy="58" rx="34" ry="26" className="cond-tejido cond-auriculas" />
            <ellipse cx="145" cy="58" rx="34" ry="26" className="cond-tejido cond-auriculas" />
            <path d="M48 92 Q 42 150 110 190 L110 92 Z" className="cond-tejido cond-ventriculos" />
            <path d="M172 92 Q 178 150 110 190 L110 92 Z" className="cond-tejido cond-ventriculos" />
            <path d="M110 95 L110 118" className="cond-via cond-his" />
            <path d="M110 118 Q 96 140 80 164" className="cond-via cond-ramas" />
            <path d="M110 118 Q 126 140 142 162" className="cond-via cond-ramas" />
            <path d="M80 164 l-10 9 M80 164 l3 13 M142 162 l10 9 M142 162 l-3 13" className="cond-via cond-purkinje" />
            <circle cx="60" cy="42" r="6" className="cond-nodo cond-nsa" />
            <circle cx="110" cy="90" r="6" className="cond-nodo cond-nav" />
            <text x="60" y="28" textAnchor="middle" className="cond-rotulo">NSA</text>
            <text x="128" y="93" className="cond-rotulo">NAV</text>
            <text x="116" y="112" className="cond-rotulo">His</text>
          </svg>
          <svg className="visual-svg" viewBox={`0 0 ${ANCHO_ECG} 70`} aria-hidden="true">
            <polyline points={puntosEcg} className="ecg-trazo" />
            <line ref={cursor} x1={0} x2={0} y1={0} y2={70} className="visual-cursor" />
          </svg>
        </div>
        <ol className="cond-pasos">
          {PASOS_CONDUCCION.map((p, i) => (
            <li key={p.etapa} data-paso={p.etapa}>
              <div className="cond-paso-titulo">
                <strong>{`${i + 1}. ${p.estructura}`}</strong>
                <button
                  type="button"
                  className="btn-preset"
                  onClick={() => {
                    rep.pausar();
                    dibujar(tiempoDeEtapa(p.etapa, l));
                  }}
                >
                  Ver este paso
                </button>
              </div>
              <div>{p.queHace}</div>
              <div className="cond-paso-ecg">{`En el ECG: ${p.ecg}`}</div>
            </li>
          ))}
        </ol>
      </div>
      <div className="visual-pie">
        <ControlesAnimacion rep={rep} />
      </div>
    </figure>
  );
};

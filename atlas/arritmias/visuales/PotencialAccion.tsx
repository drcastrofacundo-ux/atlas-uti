import { useMemo, useRef } from 'react';
import type { ComponenteVisual } from '@motor/visuales/tipos';
import { useAnimacion, useReproduccion } from '@motor/visuales/useAnimacion';
import { ControlesAnimacion } from '@motor/visuales/ControlesAnimacion';
import { CICLO_MS, LATIDO_BASE, TIRA_BASE, muestrear, polilinea, xDe } from './comun';
import { faseEn, finRefractarioAbsoluto, potencialAccion } from './tiempos';
import { TEXTOS_PA } from './textos';

const ANCHO = 320;
const ALTO_PA = 120;
const Y0_ECG = 175;
const ALTO_TOTAL = 210;
/** Aire arriba para que el rótulo de la fase 1 (sobre el pico) no se corte. */
const MARGEN_SUP = 14;
/** -90 mV abajo (y = 110), +20 mV arriba (y = 10). */
const yPa = (mv: number) => 110 - ((mv + 90) * 100) / 110;

export const PotencialAccion: ComponenteVisual = ({ spec }) => {
  const l = LATIDO_BASE;
  const puntosPa = useMemo(() => polilinea(muestrear((t) => potencialAccion(t, l)).map((v) => (v + 90) / 1.1), 4, ANCHO, 110, 1), [l]);
  const puntosEcg = useMemo(() => polilinea(TIRA_BASE.valores, TIRA_BASE.dtMs, ANCHO, Y0_ECG, 25), []);
  const figura = useRef<HTMLElement>(null);
  const cursor = useRef<SVGLineElement>(null);
  const rotulo = useRef<SVGTextElement>(null);
  const rep = useReproduccion(true);

  useAnimacion(
    figura,
    (t) => {
      const x = xDe(t, ANCHO).toFixed(1);
      cursor.current?.setAttribute('x1', x);
      cursor.current?.setAttribute('x2', x);
      if (rotulo.current) rotulo.current.textContent = `Fase ${faseEn(t, l)}`;
    },
    { activo: rep.reproduciendo, velocidad: rep.velocidad, cicloMs: CICLO_MS }
  );

  const x0 = xDe(l.inicioQrs, ANCHO);
  const xFin = xDe(l.inicioQrs + l.qtMs, ANCHO);
  const xAbs = xDe(finRefractarioAbsoluto(l), ANCHO);
  const xFase = (dMs: number) => xDe(l.inicioQrs + dMs, ANCHO);

  return (
    <figure className="visual visual-pa" ref={figura}>
      <figcaption className="visual-titulo">{typeof spec.titulo === 'string' ? spec.titulo : TEXTOS_PA.titulo}</figcaption>
      <svg className="visual-svg" viewBox={`0 ${-MARGEN_SUP} ${ANCHO} ${ALTO_TOTAL + MARGEN_SUP}`} role="img" aria-label={TEXTOS_PA.alt}>
        <rect x={x0} y={4} width={xAbs - x0} height={ALTO_PA - 4} className="pa-refractario-abs" />
        <rect x={xAbs} y={4} width={xFin - xAbs} height={ALTO_PA - 4} className="pa-refractario-rel" />
        <text x={(x0 + xAbs) / 2} y={ALTO_PA + 11} textAnchor="middle" className="pa-rotulo">
          {TEXTOS_PA.absoluto}
        </text>
        <text x={(xAbs + xFin) / 2} y={ALTO_PA + 11} textAnchor="middle" className="pa-rotulo">
          {TEXTOS_PA.relativo}
        </text>
        <polyline points={puntosPa} className="pa-trazo" />
        <text x={x0 - 10} y={yPa(-30)} className="pa-fase">0</text>
        <text x={xFase(18)} y={yPa(28)} className="pa-fase">1</text>
        <text x={xFase(120)} y={yPa(14)} className="pa-fase">2</text>
        <text x={xFase(l.qtMs - 60)} y={yPa(-30)} className="pa-fase">3</text>
        <text x={xDe(60, ANCHO)} y={yPa(-80)} className="pa-fase">4</text>
        <line x1={0} x2={ANCHO} y1={Y0_ECG} y2={Y0_ECG} className="pa-base" />
        <polyline points={puntosEcg} className="ecg-trazo" />
        <line ref={cursor} x1={0} x2={0} y1={-MARGEN_SUP} y2={ALTO_TOTAL} className="visual-cursor" />
        <text ref={rotulo} x={ANCHO - 4} y={ALTO_TOTAL - 4} textAnchor="end" className="pa-rotulo" />
      </svg>
      <ul className="pa-leyenda">
        {TEXTOS_PA.leyenda.map((f) => (
          <li key={f.fase}>
            <strong>{f.fase}</strong>
            {f.texto}
          </li>
        ))}
      </ul>
      <div className="visual-pie">
        <ControlesAnimacion rep={rep} />
      </div>
    </figure>
  );
};

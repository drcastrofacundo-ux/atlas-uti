import React, { useId, useMemo, useRef, useState } from 'react';
import { Ruler } from 'lucide-react';
import { generarTira } from './generador';
import { PRESETS, type RitmoId } from './presets';
import { fcPromedio, medidasCalibre, puntosSvg, type Medida } from './medidas';
import { msAMm } from './papel';
import { useAnimacion, useReproduccion } from '../useAnimacion';
import { ControlesAnimacion } from '../ControlesAnimacion';

export interface TiraEcgProps {
  ritmo: RitmoId;
  segundos?: number;
  semilla?: number;
  animar?: boolean;
  calibres?: boolean;
  titulo?: string;
}

const ALTO_MM = 30;
const BASE_MM = 17;

export function descripcionTira(ritmo: RitmoId, fc: number | null): string {
  const base = PRESETS[ritmo].descripcion;
  return fc === null ? base : `${base} FC calculada sobre el trazado: ${fc} por minuto.`;
}

const Calibre: React.FC<{ medida: Medida; y: number }> = ({ medida, y }) => {
  const x1 = msAMm(medida.desdeMs);
  const x2 = msAMm(medida.hastaMs);
  return (
    <g>
      <line x1={x1} x2={x2} y1={y} y2={y} className="ecg-calibre" />
      <line x1={x1} x2={x1} y1={y - 0.8} y2={y + 0.8} className="ecg-calibre" />
      <line x1={x2} x2={x2} y1={y - 0.8} y2={y + 0.8} className="ecg-calibre" />
      <text x={x2 + 0.8} y={y + 0.8} className="ecg-calibre-texto">{`${medida.etiqueta} ${medida.valorMs} ms`}</text>
    </g>
  );
};

export const TiraEcg: React.FC<TiraEcgProps> = ({ ritmo, segundos = 6, semilla = 1, animar = false, calibres = false, titulo }) => {
  const tira = useMemo(() => generarTira(ritmo, { segundos, semilla }), [ritmo, segundos, semilla]);
  const puntos = useMemo(() => puntosSvg(tira, BASE_MM), [tira]);
  const fc = fcPromedio(tira);
  const [verCalibres, setVerCalibres] = useState(calibres);
  const medidas = verCalibres ? medidasCalibre(tira) : [];
  const rep = useReproduccion(animar);
  const figura = useRef<HTMLElement>(null);
  const barrido = useRef<SVGRectElement>(null);
  const id = useId().replace(/:/g, '');
  const anchoMm = msAMm(tira.duracionMs);
  const animando = animar && rep.reproduciendo;

  // Monitor que corre: el trazo se descubre de izquierda a derecha y vuelve a empezar.
  useAnimacion(figura, (t) => barrido.current?.setAttribute('width', msAMm(t).toFixed(2)), {
    activo: animando,
    velocidad: rep.velocidad,
    cicloMs: tira.duracionMs,
  });

  return (
    <figure className="visual visual-ecg" ref={figura}>
      <figcaption className="visual-titulo">{titulo ?? PRESETS[ritmo].nombre}</figcaption>
      <div className="ecg-scroll" tabIndex={0} role="region" aria-label="Tira de ECG, desplazable">
        <svg className="ecg-svg" viewBox={`0 0 ${anchoMm} ${ALTO_MM}`} role="img" aria-label={descripcionTira(ritmo, fc)}>
          <defs>
            <pattern id={`${id}-c`} width="1" height="1" patternUnits="userSpaceOnUse">
              <path d="M 1 0 L 0 0 0 1" className="ecg-grilla-chica" />
            </pattern>
            <pattern id={`${id}-g`} width="5" height="5" patternUnits="userSpaceOnUse">
              <rect width="5" height="5" fill={`url(#${id}-c)`} />
              <path d="M 5 0 L 0 0 0 5" className="ecg-grilla-grande" />
            </pattern>
            <clipPath id={`${id}-b`}>
              <rect ref={barrido} x="0" y="0" height={ALTO_MM} width={animando ? 0 : anchoMm} />
            </clipPath>
          </defs>
          <rect width={anchoMm} height={ALTO_MM} fill={`url(#${id}-g)`} />
          <polyline points={puntos} className="ecg-trazo" clipPath={`url(#${id}-b)`} />
          {medidas.map((m, i) => (
            <Calibre key={m.etiqueta} medida={m} y={23.5 + i * 2.6} />
          ))}
        </svg>
      </div>
      <div className="visual-pie">
        <button type="button" className="btn-preset" aria-pressed={verCalibres} onClick={() => setVerCalibres((v) => !v)}>
          <Ruler size={12} /> {verCalibres ? 'Ocultar medidas' : 'Medir PR, QRS y RR'}
        </button>
        {animar && <ControlesAnimacion rep={rep} />}
        <span className="visual-nota">Trazado dibujado por el atlas, no es un ECG real · 25 mm/s · 10 mm/mV</span>
      </div>
    </figure>
  );
};

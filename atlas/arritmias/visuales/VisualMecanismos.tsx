import { useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import type { ComponenteVisual } from '@motor/visuales/tipos';
import { useAnimacion, useReproduccion, type Reproduccion } from '@motor/visuales/useAnimacion';
import { ControlesAnimacion } from '@motor/visuales/ControlesAnimacion';
import {
  CICLO_AUTOMATISMO_MS,
  CICLO_GATILLADA_MS,
  CICLO_REENTRADA_MS,
  FOCO,
  NSA,
  TARDIO,
  TEMPRANO,
  CUADRO_ESTATICO_MS,
  colaPorTiempo,
  estadoReentrada,
  progresoBloqueado,
  puntoBloqueado,
  puntoEnCircuito,
  voltajeMarcapaso,
  voltajePorPuntos,
} from './mecanismos';
import { TEXTOS_MECANISMOS as T } from './textos';

type IdMecanismo = 'automatismo' | 'gatillada' | 'reentrada';
const PESTANAS: ReadonlyArray<{ id: IdMecanismo; etiqueta: string }> = [
  { id: 'automatismo', etiqueta: 'Automatismo' },
  { id: 'gatillada', etiqueta: 'Actividad gatillada' },
  { id: 'reentrada', etiqueta: 'Reentrada' },
];

const ANCHO = 320;
const ALTO = 150;
/** -90 mV → y = 140, +20 mV → y = 30. */
const yMv = (mv: number) => 140 - (mv + 90);
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function curva(f: (t: number) => number, cicloMs: number): string {
  const pts: string[] = [];
  for (let t = 0; t <= cicloMs; t += 5) pts.push(`${((t / cicloMs) * ANCHO).toFixed(1)},${yMv(f(t)).toFixed(1)}`);
  return pts.join(' ');
}

const poner = (el: Element | null, attrs: Record<string, string>) => {
  if (!el) return;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
};

function useCursor(rep: Reproduccion, cicloMs: number, ref: RefObject<HTMLDivElement | null>) {
  const cursor = useRef<SVGLineElement>(null);
  useAnimacion(
    ref,
    (t) => {
      const x = ((t / cicloMs) * ANCHO).toFixed(1);
      poner(cursor.current, { x1: x, x2: x });
    },
    { activo: rep.reproduciendo, velocidad: rep.velocidad, cicloMs }
  );
  return cursor;
}

function PanelAutomatismo({ rep }: { rep: Reproduccion }) {
  const caja = useRef<HTMLDivElement>(null);
  const cursor = useCursor(rep, CICLO_AUTOMATISMO_MS, caja);
  const curvaNsa = useMemo(() => curva((t) => voltajeMarcapaso(t, NSA), CICLO_AUTOMATISMO_MS), []);
  const curvaFoco = useMemo(() => curva((t) => voltajeMarcapaso(t, FOCO), CICLO_AUTOMATISMO_MS), []);
  return (
    <div ref={caja}>
      <svg
        className="visual-svg"
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        role="img"
        aria-label="Dos células que se despolarizan solas: la del foco sube más empinado, llega antes al umbral y dispara más veces que la del NSA."
      >
        <polyline points={curvaNsa} className="mec-nsa" />
        <polyline points={curvaFoco} className="mec-foco" />
        <text x={4} y={14} className="mec-rotulo mec-rotulo-nsa">NSA</text>
        <text x={4} y={26} className="mec-rotulo mec-rotulo-foco">{`Foco: ${T.manda}`}</text>
        <line ref={cursor} x1={0} x2={0} y1={0} y2={ALTO} className="visual-cursor" />
      </svg>
      {T.automatismo.map((p) => (
        <p key={p} className="visual-alt">{p}</p>
      ))}
      <p className="visual-alt">{`${mayuscula(T.manda)}.`}</p>
    </div>
  );
}

function PanelGatillada({ rep }: { rep: Reproduccion }) {
  const caja = useRef<HTMLDivElement>(null);
  const [variante, setVariante] = useState<'temprano' | 'tardio'>('temprano');
  const cursor = useCursor(rep, CICLO_GATILLADA_MS, caja);
  const curvaGatillada = useMemo(
    () => curva((t) => voltajePorPuntos(variante === 'temprano' ? TEMPRANO : TARDIO, t), CICLO_GATILLADA_MS),
    [variante]
  );
  return (
    <div ref={caja}>
      <div className="visual-controles" role="group" aria-label="Tipo de pospotencial">
        {(['temprano', 'tardio'] as const).map((v) => (
          <button
            key={v}
            type="button"
            className="btn-preset"
            aria-pressed={variante === v}
            data-active={variante === v}
            onClick={() => setVariante(v)}
          >
            {v === 'temprano' ? 'Pospotenciales tempranos' : 'Pospotenciales tardíos'}
          </button>
        ))}
      </div>
      <svg
        className="visual-svg"
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        role="img"
        aria-label={
          variante === 'temprano'
            ? 'Potencial de acción en el que, durante la repolarización, la membrana vuelve a subir, alcanza el umbral y dispara un latido extra antes de llegar al reposo.'
            : 'Potencial de acción que vuelve al reposo; después aparece una oscilación que alcanza el umbral y dispara un latido extra.'
        }
      >
        <line x1={0} x2={ANCHO} y1={yMv(NSA.umbral)} y2={yMv(NSA.umbral)} className="mec-umbral" />
        <text x={ANCHO - 4} y={yMv(NSA.umbral) - 3} textAnchor="end" className="mec-rotulo">Umbral</text>
        <polyline points={curvaGatillada} className="mec-curva" />
        <text x={4} y={112} className="mec-rotulo">
          {variante === 'temprano' ? 'Pospotencial temprano' : 'Pospotencial tardío'}
        </text>
        <line ref={cursor} x1={0} x2={0} y1={0} y2={ALTO} className="visual-cursor" />
      </svg>
      <p className="visual-alt">{T.gatillada.comun}</p>
      <p className="visual-alt">{variante === 'temprano' ? T.gatillada.temprano : T.gatillada.tardio}</p>
    </div>
  );
}

function PanelReentrada({ rep }: { rep: Reproduccion }) {
  const caja = useRef<HTMLDivElement>(null);
  const frente = useRef<SVGCircleElement>(null);
  const bloqueado = useRef<SVGCircleElement>(null);
  const cola = useRef<SVGPolylineElement>(null);
  const dibujado = useRef(false);

  const dibujar = (t: number) => {
    dibujado.current = true;
    const e = estadoReentrada(t);
    const pos = (p: { x: number; y: number }) => ({ cx: p.x.toFixed(1), cy: p.y.toFixed(1) });
    poner(frente.current, e.tramo === 'entrada' ? pos({ x: 100, y: 10 + 30 * e.progreso }) : pos(puntoEnCircuito(e.s)));
    const pb = progresoBloqueado(t);
    if (pb === null) poner(bloqueado.current, { visibility: 'hidden' });
    else poner(bloqueado.current, { visibility: 'visible', ...pos(puntoBloqueado(pb)) });
    poner(cola.current, { points: colaPorTiempo(t).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') });
  };

  // Quieta (movimiento reducido o pausa antes de empezar): un cuadro representativo, no un punto suelto.
  useEffect(() => {
    if (!rep.reproduciendo && !dibujado.current) dibujar(CUADRO_ESTATICO_MS);
  });

  useAnimacion(caja, dibujar, { activo: rep.reproduciendo, velocidad: rep.velocidad, cicloMs: CICLO_REENTRADA_MS });

  return (
    <div ref={caja}>
      <svg
        className="visual-svg mec-svg-reentrada"
        viewBox="0 0 200 200"
        role="img"
        aria-label="Circuito con dos caminos: el impulso que entra se bloquea en un sentido en el camino izquierdo, baja lento por el derecho, vuelve por el izquierdo ya recuperado y queda dando vueltas. La cola del frente es el tejido en período refractario; el resto del circuito es la brecha excitable."
      >
        <path d="M100 0 V40" className="mec-circuito" />
        <path d="M100 40 H140 V160 H60 V40 Z" className="mec-circuito" />
        <line x1={52} x2={68} y1={64} y2={64} className="mec-bloqueo" />
        <polyline ref={cola} points="" className="mec-refractario" />
        <circle ref={bloqueado} cx={100} cy={40} r={3} className="mec-frente-bloqueado" visibility="hidden" />
        <circle ref={frente} cx={100} cy={10} r={4} className="mec-frente" />
        <text x={48} y={90} textAnchor="end" className="mec-rotulo">
          <tspan x={48} dy={0}>Se bloquea</tspan>
          <tspan x={48} dy={10}>en un</tspan>
          <tspan x={48} dy={10}>sentido</tspan>
        </text>
        <text x={148} y={96} className="mec-rotulo">
          <tspan x={148} dy={0}>Conduce</tspan>
          <tspan x={148} dy={10}>lento</tspan>
        </text>
      </svg>
      <ul className="mec-leyenda">
        <li><span className="mec-muestra mec-muestra-frente" aria-hidden="true" /> Frente de onda</li>
        <li><span className="mec-muestra mec-muestra-refractario" aria-hidden="true" /> {`Cola: longitud de onda, ${T.reentrada[1]}`}</li>
        <li><span className="mec-muestra mec-muestra-brecha" aria-hidden="true" /> Brecha excitable: el resto del circuito, ya recuperado</li>
      </ul>
      <p className="visual-alt">{T.reentrada[0]}</p>
      <p className="visual-alt">{T.reentrada[2]}</p>
    </div>
  );
}

export const Mecanismos: ComponenteVisual = ({ spec }) => {
  const inicial = PESTANAS.find((p) => p.id === spec.inicial)?.id ?? 'automatismo';
  const [activo, setActivo] = useState<IdMecanismo>(inicial);
  const rep = useReproduccion(true);
  const idBase = useId().replace(/:/g, '');
  const idTab = (id: IdMecanismo) => `${idBase}-tab-${id}`;

  return (
    <figure className="visual visual-mecanismos">
      <figcaption className="visual-titulo">{typeof spec.titulo === 'string' ? spec.titulo : 'Los tres mecanismos de arritmia'}</figcaption>
      <div className="mec-tabs" role="tablist" aria-label="Mecanismo">
        {PESTANAS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            id={idTab(p.id)}
            aria-selected={activo === p.id}
            aria-controls={`${idBase}-panel`}
            className="btn-preset"
            data-active={activo === p.id}
            onClick={() => setActivo(p.id)}
          >
            {p.etiqueta}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${idBase}-panel`} aria-labelledby={idTab(activo)}>
        {activo === 'automatismo' && <PanelAutomatismo rep={rep} />}
        {activo === 'gatillada' && <PanelGatillada rep={rep} />}
        {activo === 'reentrada' && <PanelReentrada rep={rep} />}
      </div>

      <div className="visual-pie">
        <ControlesAnimacion rep={rep} />
      </div>
    </figure>
  );
};

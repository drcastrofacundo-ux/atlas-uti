import React from 'react';
import type { VisualSpec } from './tipos';
import { useVisualesAtlas } from './VisualesContext';
import { TiraEcg } from './ecg/TiraEcg';
import { PRESETS, type RitmoId } from './ecg/presets';

const esRitmo = (x: unknown): x is RitmoId => typeof x === 'string' && Object.prototype.hasOwnProperty.call(PRESETS, x);
const numero = (x: unknown) => (typeof x === 'number' ? x : undefined);
const booleano = (x: unknown) => (typeof x === 'boolean' ? x : undefined);
const texto = (x: unknown) => (typeof x === 'string' ? x : undefined);

const Aviso: React.FC<{ texto: string }> = ({ texto: t }) => (
  <div className="visual-error" role="alert">
    {t}
  </div>
);

/** Si un visual se rompe, se rompe solo él y no el módulo entero. */
class LimiteVisual extends React.Component<{ children: React.ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? <Aviso texto="Este visual no se pudo dibujar." /> : this.props.children;
  }
}

export const Visual: React.FC<{ spec: VisualSpec }> = ({ spec }) => {
  const registro = useVisualesAtlas();
  let contenido: React.ReactNode;
  if (spec.tipo === 'ecg') {
    contenido = esRitmo(spec.ritmo) ? (
      <TiraEcg
        ritmo={spec.ritmo}
        segundos={numero(spec.segundos)}
        semilla={numero(spec.semilla)}
        animar={booleano(spec.animar)}
        calibres={booleano(spec.calibres)}
        titulo={texto(spec.titulo)}
      />
    ) : (
      <Aviso texto={`Ritmo de ECG desconocido: ${String(spec.ritmo)}`} />
    );
  } else {
    const Componente = Object.prototype.hasOwnProperty.call(registro, spec.tipo) ? registro[spec.tipo] : undefined;
    contenido = Componente ? <Componente spec={spec} /> : <Aviso texto={`No se encontró el visual "${spec.tipo}".`} />;
  }
  return <LimiteVisual>{contenido}</LimiteVisual>;
};

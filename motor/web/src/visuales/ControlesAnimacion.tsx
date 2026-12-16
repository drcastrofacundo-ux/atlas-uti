import React from 'react';
import { Pause, Play } from 'lucide-react';
import type { Reproduccion } from './useAnimacion';

const VELOCIDADES = [
  { v: 1, rotulo: '1×', nombre: 'Velocidad normal' },
  { v: 0.5, rotulo: '½×', nombre: 'Velocidad a la mitad' },
  { v: 0.25, rotulo: '¼×', nombre: 'Velocidad a un cuarto' },
] as const;

export const ControlesAnimacion: React.FC<{ rep: Reproduccion }> = ({ rep }) => (
  <div className="visual-controles" role="group" aria-label="Controles de la animación">
    <button type="button" className="btn-preset" aria-pressed={rep.reproduciendo} onClick={rep.alternar}>
      {rep.reproduciendo ? <Pause size={12} /> : <Play size={12} />} {rep.reproduciendo ? 'Pausa' : 'Reproducir'}
    </button>
    {VELOCIDADES.map(({ v, rotulo, nombre }) => (
      <button
        key={v}
        type="button"
        className="btn-preset"
        data-active={rep.velocidad === v}
        aria-pressed={rep.velocidad === v}
        aria-label={nombre}
        onClick={() => rep.setVelocidad(v)}
      >
        {rotulo}
      </button>
    ))}
    {rep.reducir && !rep.reproduciendo && (
      <span className="visual-nota">Tu sistema pide menos movimiento: la animación arranca quieta.</span>
    )}
  </div>
);

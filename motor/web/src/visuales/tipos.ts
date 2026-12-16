import type React from 'react';

/** Lo que va dentro de un bloque ```visual del markdown: un objeto con "tipo" y lo que ese visual acepte. */
export interface VisualSpec {
  tipo: string;
  titulo?: string;
  [clave: string]: unknown;
}

/** Componente de un visual del atlas: recibe el JSON del bloque. */
export type ComponenteVisual = React.ComponentType<{ spec: VisualSpec }>;

/** Componente de la pestaña Simulador de un módulo. */
export type ComponenteSimulador = React.ComponentType;

export function esVisualSpec(x: unknown): x is VisualSpec {
  return typeof x === 'object' && x !== null && !Array.isArray(x) && typeof (x as { tipo?: unknown }).tipo === 'string';
}

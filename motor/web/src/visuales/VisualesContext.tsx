import React, { createContext, useContext } from 'react';
import type { ComponenteVisual } from './tipos';

const Contexto = createContext<Record<string, ComponenteVisual>>({});

/** El registro de visuales del atlas llega por contexto (main.tsx), así los tests no dependen de src/data/generated. */
export const VisualesProvider: React.FC<{ visuales: Record<string, ComponenteVisual>; children: React.ReactNode }> = ({
  visuales,
  children,
}) => <Contexto.Provider value={visuales}>{children}</Contexto.Provider>;

export const useVisualesAtlas = (): Record<string, ComponenteVisual> => useContext(Contexto);

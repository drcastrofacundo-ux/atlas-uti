export interface VisualSpecPlano {
  tipo: string;
  titulo?: string;
  [clave: string]: unknown;
}

export type Segmento =
  | { tipo: 'md'; texto: string }
  | { tipo: 'visual'; linea: number; spec: VisualSpecPlano }
  | { tipo: 'error'; linea: number; mensaje: string };

export declare const RITMOS_ECG: readonly string[];
export declare const TIPOS_MOTOR: readonly string[];
export declare function segmentarMarkdown(md: string): Segmento[];
export declare function erroresDeSpec(spec: VisualSpecPlano, idsAtlas?: readonly string[]): string[];
export declare function validarDirectivas(md: string, idsAtlas?: readonly string[]): string[];
export declare function quitarVisuales(md: string): string;

/**
 * Glosario del Atlas: ninguna sigla sin desarrollar, y ninguna definicion sin
 * su porque.
 *
 * Cada entrada tiene cuatro campos, y los cuatro son obligatorios:
 *  - sigla:     como aparece en pantalla.
 *  - expansion: que quieren decir esas letras, en el idioma original si la
 *               sigla viene del ingles, mas la traduccion.
 *  - que:       que mide o que es, en una frase.
 *  - porque:    por que existe / por que importa / que decision cambia.
 *
 * El campo `fuente` solo va cuando el numero o el umbral sale de un trabajo
 * concreto. Si no hay fuente, es fisiologia o definicion de consenso.
 */

import { GLOSARIO } from './generated/atlas-bindings';

export interface EntradaGlosario {
  sigla: string;
  expansion: string;
  que: string;
  porque: string;
  formula?: string;
  fuente?: string;
}

export { GLOSARIO };

/** Devuelve las entradas pedidas, en el orden en que se piden, salteando las que no existen. */
export function entradas(claves: string[]): EntradaGlosario[] {
  return claves.map((k) => GLOSARIO[k]).filter((e): e is EntradaGlosario => Boolean(e));
}

/**
 * Siglas que de verdad aparecen en un texto.
 *
 * Lo delicado acá es no matchear adentro de otra palabra: "OR" no puede
 * encenderse dentro de "POR", ni "NA" dentro de "NADA", ni "VT" dentro de
 * "VTI". Por eso cada sigla se busca con limites propios en vez de con \b,
 * que en JavaScript no entiende ni los acentos ni los subindices ni los
 * caracteres como Δ, / o _ que varias siglas llevan adentro.
 */
const LETRA = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9₀₁₂₃₄₅₆₇₈₉';

function escapar(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PATRONES: Array<{ clave: string; re: RegExp }> = Object.keys(GLOSARIO).map((clave) => ({
  clave,
  // Ni letra/numero pegado antes, ni pegado despues. Tampoco un guion o una
  // barra pegados, para que "SEP-1" no encienda dentro de "SEP-1-like" y para
  // que "PP" no encienda dentro de "DPP" o "MPP".
  re: new RegExp(`(^|[^${LETRA}\\-/_])${escapar(clave)}($|[^${LETRA}\\-/_])`),
}));

export function siglasEnTexto(texto: string): string[] {
  if (!texto) return [];
  return PATRONES.filter(({ re }) => re.test(texto)).map(({ clave }) => clave);
}

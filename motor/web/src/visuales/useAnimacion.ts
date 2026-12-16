import { useEffect, useRef, useState, type RefObject } from 'react';

export function debeReproducir(eleccion: boolean | null, autoplay: boolean, reducir: boolean): boolean {
  return eleccion ?? (autoplay && !reducir);
}

/** Tiempo escalado por la velocidad, que vuelve a 0 al completar el ciclo. Si la pestaña estuvo quieta, no salta. */
export function avanzarReloj(tMs: number, dtRealMs: number, velocidad: number, cicloMs: number): number {
  return (tMs + Math.min(dtRealMs, 100) * velocidad) % cicloMs;
}

export function usePrefiereMenosMovimiento(): boolean {
  // Lectura síncrona al montar: un usuario con movimiento reducido no ve ni un cuadro animado.
  const [reducir, setReducir] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const actualizar = () => setReducir(mq.matches);
    actualizar();
    mq.addEventListener('change', actualizar);
    return () => mq.removeEventListener('change', actualizar);
  }, []);
  return reducir;
}

export interface Reproduccion {
  reproduciendo: boolean;
  alternar: () => void;
  pausar: () => void;
  velocidad: number;
  setVelocidad: (v: number) => void;
  reducir: boolean;
}

/** Estado de play/pausa y velocidad. Con movimiento reducido arranca quieta, pero se puede reproducir a mano. */
export function useReproduccion(autoplay: boolean): Reproduccion {
  const reducir = usePrefiereMenosMovimiento();
  const [eleccion, setEleccion] = useState<boolean | null>(null);
  const [velocidad, setVelocidad] = useState(1);
  const reproduciendo = debeReproducir(eleccion, autoplay, reducir);
  return {
    reproduciendo,
    alternar: () => setEleccion(!reproduciendo),
    pausar: () => setEleccion(false),
    velocidad,
    setVelocidad,
    reducir,
  };
}

export interface OpcionesAnimacion {
  activo: boolean;
  velocidad: number;
  cicloMs: number;
}

/**
 * Llama a `alCuadro(tMs)` en cada cuadro mientras esté activa y el elemento se vea en pantalla.
 * Fuera de pantalla no hay requestAnimationFrame. El dibujo se hace por refs, sin setState.
 */
export function useAnimacion(
  ref: RefObject<Element | null>,
  alCuadro: (tMs: number) => void,
  { activo, velocidad, cicloMs }: OpcionesAnimacion
): void {
  const [visible, setVisible] = useState(false);
  const tRef = useRef(0);
  const cb = useRef(alCuadro);
  cb.current = alCuadro;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  useEffect(() => {
    if (!activo || !visible) return;
    let id = 0;
    let previo = performance.now();
    const cuadro = (ahora: number) => {
      tRef.current = avanzarReloj(tRef.current, ahora - previo, velocidad, cicloMs);
      previo = ahora;
      cb.current(tRef.current);
      id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, [activo, visible, velocidad, cicloMs]);
}

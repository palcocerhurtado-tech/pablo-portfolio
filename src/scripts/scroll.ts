// Scroll suave (Lenis) integrado con ScrollTrigger. Solo en escritorio, con puntero fino y movimiento activo.
// Sin Lenis, el scroll es nativo y las anclas funcionan igual.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const HEADER_OFFSET = -76; // alto de la cabecera fija

let lenis: Lenis | null = null;

/** Detiene o reanuda el scroll suave (p. ej. con un diálogo abierto). No hace nada sin Lenis. */
export function setSmoothPaused(paused: boolean): void {
  if (!lenis) return;
  if (paused) lenis.stop();
  else lenis.start();
}

/** Desplaza a una posición vertical, con Lenis si está activo. */
export function scrollToY(y: number): void {
  if (lenis) lenis.scrollTo(y, { duration: 0.8 });
  else window.scrollTo({ top: y });
}

/** Activa Lenis si procede. Devuelve la función que lo desmonta. */
export function mountSmoothScroll(animate: boolean): () => void {
  const fine = window.matchMedia('(pointer: fine) and (min-width: 900px)').matches;
  if (!animate || !fine) return () => {};

  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);

  const tick = (time: number): void => {
    lenis?.raf(time * 1000);
  };
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // Anclas internas: Lenis las lleva con su propio desplazamiento.
  const onClick = (e: MouseEvent): void => {
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || a.hash.length < 2) return;
    const target = document.querySelector<HTMLElement>(a.hash);
    if (!target) return;
    e.preventDefault();
    lenis?.scrollTo(target, { offset: HEADER_OFFSET, duration: 1.1 });
    history.replaceState(null, '', a.hash);
  };
  document.addEventListener('click', onClick);

  return () => {
    document.removeEventListener('click', onClick);
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

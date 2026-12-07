// 03 · Cómo pienso: línea de progreso dorada que avanza con el scroll por los pasos.
const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

/** Devuelve la función que desmonta el listener. Sin movimiento, la línea queda completa. */
export function mountMethod(animate: boolean): () => void {
  const root = document.querySelector<HTMLElement>('[data-method]');
  const bar = root?.querySelector<HTMLElement>('[data-method-progress]');
  const list = root?.querySelector<HTMLElement>('.steps');
  if (!bar || !list) return () => {};

  const update = (): void => {
    if (!animate) {
      bar.style.transform = 'scaleY(1)';
      return;
    }
    const r = list.getBoundingClientRect();
    const p = clamp((window.innerHeight * 0.6 - r.top) / r.height, 0, 1);
    bar.style.transform = `scaleY(${p.toFixed(4)})`;
  };

  let ticking = false;
  const onScroll = (): void => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  update();

  return () => {
    window.removeEventListener('scroll', onScroll);
    bar.style.transform = '';
  };
}

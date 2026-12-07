// Línea que se rellena con el scroll a lo largo de una lista (Cómo pienso, línea de tiempo).
// Sin movimiento, la línea queda completa. Devuelve la función que desmonta el listener.
const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

export function mountFill(rootSel: string, fillSel: string, listSel: string, animate: boolean): () => void {
  const root = document.querySelector<HTMLElement>(rootSel);
  const bar = root?.querySelector<HTMLElement>(fillSel);
  const list = root?.querySelector<HTMLElement>(listSel);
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

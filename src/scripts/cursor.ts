// Cursor personalizado: punto dorado y anillo que crece sobre elementos interactivos y muestra «VER» en proyectos.
// Solo con puntero fino, escritorio y movimiento activo. El nativo se oculta (html.has-cursor) salvo en campos.
export function mountCursor(animate: boolean): () => void {
  const el = document.querySelector<HTMLElement>('[data-cursor]');
  const fine = window.matchMedia('(pointer: fine) and (min-width: 900px)').matches;
  const root = document.documentElement;
  if (!el || !animate || !fine) {
    root.classList.remove('has-cursor');
    return () => {};
  }

  root.classList.add('has-cursor');
  let x = -100;
  let y = -100;
  let cx = -100;
  let cy = -100;
  let raf = 0;

  const loop = (): void => {
    cx += (x - cx) * 0.22;
    cy += (y - cy) * 0.22;
    el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(loop) : 0;
  };

  const onMove = (e: PointerEvent): void => {
    x = e.clientX;
    y = e.clientY;
    el.classList.add('is-on');
    if (!raf) raf = requestAnimationFrame(loop);
  };

  const onOver = (e: PointerEvent): void => {
    const t = e.target as Element | null;
    const view = t?.closest('[data-cursor-view]');
    const hit = t?.closest('a, button, summary, [data-magnetic]');
    const field = t?.closest('input, textarea, select');
    el.classList.toggle('is-view', !!view);
    el.classList.toggle('is-hover', !!hit && !view);
    el.classList.toggle('is-field', !!field);
  };

  const onLeave = (): void => el.classList.remove('is-on');

  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerover', onOver);
  document.documentElement.addEventListener('pointerleave', onLeave);

  return () => {
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerover', onOver);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    if (raf) cancelAnimationFrame(raf);
    el.classList.remove('is-on', 'is-view', 'is-hover', 'is-field');
    root.classList.remove('has-cursor');
  };
}

// Puntero fino: botones magnéticos (≤ 8 px) e inclinación muy sutil de las certificaciones (≤ 3°).
// Solo con movimiento activo. Devuelve la función que desmonta los listeners.
const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

export function mountPointer(animate: boolean): () => void {
  const fine = window.matchMedia('(pointer: fine) and (min-width: 900px)').matches;
  if (!animate || !fine) return () => {};

  const cleanups: Array<() => void> = [];

  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const move = (e: PointerEvent): void => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate3d(${clamp(dx * 0.15, -8, 8).toFixed(2)}px, ${clamp(dy * 0.15, -8, 8).toFixed(2)}px, 0)`;
    };
    const leave = (): void => {
      el.style.transform = '';
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    cleanups.push(() => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.style.transform = '';
    });
  });

  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    const move = (e: PointerEvent): void => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(800px) rotateX(${(-py * 3).toFixed(2)}deg) rotateY(${(px * 3).toFixed(2)}deg)`;
    };
    const leave = (): void => {
      el.style.transform = '';
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    cleanups.push(() => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.style.transform = '';
    });
  });

  return () => cleanups.forEach((fn) => fn());
}

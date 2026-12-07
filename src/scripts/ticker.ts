import { motionPaused } from './motion';

// Franja de palabras en bucle. Velocidad base suave; reacciona levemente al scroll.
// Con movimiento pausado o reducido, no se mueve.
export function initTicker(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>('[data-ticker-track]');
  if (!track) return;

  const BASE_SPEED = 56; // px por segundo
  const MAX_BOOST = 420;
  let x = 0;
  let boost = 0;
  let half = 0;
  let lastT = performance.now();
  let lastY = window.scrollY;
  let visible = true;

  const measure = (): void => {
    half = track.scrollWidth / 2;
  };
  measure();
  new ResizeObserver(measure).observe(track);

  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      boost = Math.min(boost + Math.abs(y - lastY) * 2.2, MAX_BOOST);
      lastY = y;
    },
    { passive: true },
  );

  new IntersectionObserver((entries) => {
    visible = !!entries[0]?.isIntersecting;
  }).observe(root);

  const frame = (now: number): void => {
    const dt = Math.min(0.064, (now - lastT) / 1000);
    lastT = now;
    boost *= Math.exp(-dt * 3);
    if (visible && !document.hidden && !motionPaused() && half > 0) {
      x -= (BASE_SPEED + boost) * dt;
      if (-x >= half) x += half;
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

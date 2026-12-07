// Orquesta el comportamiento de la home (Fase 2).
// - Las interacciones (filtros, diálogo) se montan una vez.
// - Lo animado (Lenis, ScrollTrigger, telón, paralaje, revelados) se monta y desmonta según el botón de pausa
//   y la preferencia de movimiento reducido. Al cambiar, se reconstruye todo lo animado.
import { motionPaused, onMotionChange } from './motion';
import { initWorkInteractions, mountWorkPin } from './work';
import { mountSmoothScroll } from './scroll';
import { mountUniverse } from './universe';
import { mountMethod } from './method';
import { mountReveal } from './reveal';

const canAnimate = (): boolean =>
  !motionPaused() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initFeatures(): void {
  if (!document.querySelector('[data-work], [data-universe], [data-method]')) return;

  initWorkInteractions();

  let teardown: Array<() => void> = [];
  const mount = (): void => {
    const animate = canAnimate();
    teardown = [mountSmoothScroll(animate), mountWorkPin(animate), mountUniverse(animate), mountMethod(animate), mountReveal(animate)];
  };
  const unmount = (): void => {
    teardown.forEach((fn) => fn());
    teardown = [];
  };

  mount();
  onMotionChange(() => {
    unmount();
    mount();
  });
}

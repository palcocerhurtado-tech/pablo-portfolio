// Orquesta el comportamiento de la home (Fase 2).
// - Las interacciones (filtros, diálogo) se montan una vez.
// - Lo animado (Lenis, ScrollTrigger, telón, paralaje, revelados) se monta y desmonta según el botón de pausa
//   y la preferencia de movimiento reducido. Al cambiar, se reconstruye todo lo animado.
import { motionPaused, onMotionChange } from './motion';
import { initWorkInteractions, mountWorkPin } from './work';
import { mountSmoothScroll } from './scroll';
import { mountUniverse } from './universe';
import { mountFill } from './fill';
import { mountPointer } from './pointer';
import { mountCursor } from './cursor';
import { mountVault } from './contact';
import { mountReveal } from './reveal';

const canAnimate = (): boolean =>
  !motionPaused() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initFeatures(): void {
  initWorkInteractions();

  let teardown: Array<() => void> = [];
  const mount = (): void => {
    const animate = canAnimate();
    teardown = [
      mountSmoothScroll(animate),
      mountWorkPin(animate),
      mountUniverse(animate),
      mountFill('[data-method]', '[data-method-progress]', '.steps', animate),
      mountFill('[data-timeline]', '[data-fill]', '.timeline', animate),
      mountReveal(animate),
      mountPointer(animate),
      mountCursor(animate),
      mountVault(animate),
    ];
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

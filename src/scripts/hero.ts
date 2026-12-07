import { motionPaused, onMotionChange } from './motion';

// Hora local de Zaragoza, paralaje sutil del retrato y arranque diferido del WebGL.
export function initHero(): void {
  const root = document.querySelector<HTMLElement>('[data-hero]');
  if (!root) return;

  // Hora local (Zaragoza = Europe/Madrid), actualizada cada pocos segundos.
  const timeEl = root.querySelector<HTMLElement>('[data-local-time]');
  if (timeEl) {
    const fmt = new Intl.DateTimeFormat(timeEl.dataset.locale || 'es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Madrid',
    });
    const tick = (): void => {
      timeEl.textContent = fmt.format(new Date());
    };
    tick();
    window.setInterval(tick, 15000);
  }

  // Paralaje del retrato: pocos píxeles, solo con movimiento activo.
  const portrait = root.querySelector<HTMLElement>('[data-parallax]');
  let ticking = false;
  const parallax = (): void => {
    ticking = false;
    if (!portrait) return;
    const value = motionPaused() ? 0 : -window.scrollY * 0.05;
    portrait.style.setProperty('--py', `${value.toFixed(1)}px`);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(parallax);
      }
    },
    { passive: true },
  );
  onMotionChange(() => parallax());
  parallax();

  // WebGL: solo si el equipo lo aguanta, después del primer pintado y en un módulo aparte.
  const canvas = root.querySelector<HTMLCanvasElement>('[data-hero-canvas]');
  const bg = root.querySelector<HTMLElement>('[data-hero-bg]');
  if (canvas && bg) {
    const boot = async (): Promise<void> => {
      // La comprobación (que crea un contexto de prueba) se hace aquí, ya fuera del camino crítico.
      if (!canUseWebGL()) return;
      const mod = await import('./webgl-hero');
      const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
      mod.startHeroWebGL({ canvas, container: bg, mobile });
    };
    const schedule = (): void => {
      window.setTimeout(() => void boot(), 200);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
  }
}

function canUseWebGL(): boolean {
  if (motionPaused()) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return false;
  if ((navigator.hardwareConcurrency || 0) < 4) return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) return false;
  const probe = document.createElement('canvas');
  const gl = (probe.getContext('webgl') ?? probe.getContext('experimental-webgl')) as WebGLRenderingContext | null;
  if (!gl) return false;
  gl.getExtension('WEBGL_lose_context')?.loseContext(); // libera el contexto de prueba
  return true;
}

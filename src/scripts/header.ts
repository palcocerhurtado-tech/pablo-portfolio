import { motionPaused, onMotionChange, setMotionPaused } from './motion';

export function initHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;

  const root = document.documentElement;
  const progress = header.querySelector<HTMLElement>('[data-progress]');
  const menuBtn = header.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  // El panel está fuera de la cabecera (ver Header.astro): se busca en el documento.
  const panel = document.querySelector<HTMLElement>('[data-mobile-menu]');
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main [data-theme]'));

  // Scroll: sombra, ocultar al bajar, barra de progreso y tema (oscuro/claro) según la sección bajo la cabecera.
  let lastY = window.scrollY;
  let ticking = false;

  const update = (): void => {
    ticking = false;
    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;
    const menuOpen = root.classList.contains('menu-open');

    header.classList.toggle('is-scrolled', y > 24);
    header.classList.toggle('is-hidden', !menuOpen && y > 240 && dy > 0);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;

    if (menuOpen) {
      if (header.dataset.theme !== 'dark') header.dataset.theme = 'dark';
      return;
    }

    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= 40 && r.bottom > 40) {
        const theme = s.dataset.theme === 'light' ? 'light' : 'dark';
        if (header.dataset.theme !== theme) header.dataset.theme = theme;
        break;
      }
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();

  // Menú móvil: accesible, bloquea el scroll, se cierra con Esc.
  const setMenu = (open: boolean): void => {
    root.classList.toggle('menu-open', open);
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = (open ? menuBtn.dataset.close : menuBtn.dataset.open) ?? '';
    }
    if (panel) panel.hidden = !open;
    if (open) {
      header.classList.remove('is-hidden');
      header.dataset.theme = 'dark';
      panel?.querySelector<HTMLElement>('a')?.focus();
    } else {
      menuBtn?.focus();
    }
  };

  menuBtn?.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  panel?.querySelectorAll<HTMLElement>('[data-menu-link]').forEach((a) => {
    a.addEventListener('click', () => setMenu(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false);
  });

  // Idioma: recordar la preferencia. La navegación la hace el enlace.
  header.querySelectorAll<HTMLAnchorElement>('[data-lang]').forEach((a) => {
    a.addEventListener('click', () => {
      try {
        localStorage.setItem('archon-lang', a.dataset.lang ?? 'es');
      } catch {
        // Sin almacenamiento no pasa nada.
      }
    });
  });

  // Pausa de movimiento: cabecera y pie. Todos los botones reflejan el estado actual.
  const motionBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]'));
  const syncMotion = (): void => {
    const paused = motionPaused();
    for (const btn of motionBtns) {
      const label = btn.querySelector<HTMLElement>('.motion-toggle__label');
      if (label) label.textContent = (paused ? btn.dataset.paused : btn.dataset.running) ?? '';
    }
  };
  for (const btn of motionBtns) {
    btn.addEventListener('click', () => setMotionPaused(!motionPaused()));
  }
  onMotionChange(syncMotion);
  syncMotion();
}
